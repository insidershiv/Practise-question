######################      
# - Creator:      Rajat Goel
######################
#Comments
########################

import json
import boto3 
import psycopg2
import uuid
import datetime
import requests, os
import tempfile
import subprocess
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    BaseDocTemplate, Paragraph, Table, TableStyle, Spacer, PageBreak,
    Frame, PageTemplate, FrameBreak
)

s3_client = boto3.client('s3')

cognito_client = boto3.client('cognito-idp')
ssm_client = boto3.client('ssm')
lambda_client = boto3.client('lambda')
headers = {"X-Aws-Parameters-Secrets-Token": os.environ.get('AWS_SESSION_TOKEN')}

def lambda_handler(event, context):
    print("INITIAL EVENT", event)


    req = Transaction()
    context = {}

    req.status = True
    req.message = ''
    req.context = context
    req.validate_fields([])
    req.database_connection()

    if req.status:
        req.create()
  
    if not req.status:  
        return {
                "statusCode": 400,
                "isBase64Encoded": False,
                "statusDescription": "400 Bad Request",
                "headers": {
                    "Set-cookie": "cookies",
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,x-requested-with",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Credentials" : "true",
                    "Access-Control-Allow-Methods":"OPTIONS,GET,POST,PUT,DELETE"
                },
                "body": json.dumps({
                    "message": req.message,
                    "status": False
                })
            }

    return {
        "statusCode": 200,
        "isBase64Encoded": False,
        "statusDescription": "200 OK",
        "headers": {
            "Set-cookie": "cookies",
            "Content-Type": "application/json",
            "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,x-requested-with",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Credentials" : "true",
            "Access-Control-Allow-Methods":"OPTIONS,GET,POST,PUT,DELETE"
        },
        "body": json.dumps({
            "message": req.message,
            "status": True
        })
    }


class Transaction(object):

    def validate_fields(self, fields):
        context_fields = self.context.keys()
        for field in fields:
            if field not in context_fields:
                self.status = False
                self.message = "{0} field is required.".format(field)
                return


    def close_connection(self):
        self.cur.close()


    def database_connection(self):
        db = {}
        try:
            r = requests.get("http://localhost:2773/secretsmanager/get?secretId="+"wallet-db-secret", headers=headers)
            db = json.loads(json.loads(r.text)["SecretString"])
            params = {'database': db["dbname"],'user': db["username"],'password': db["password"],'host': db["host"],'port': db["port"]}
    
            conn = psycopg2.connect(**params)
            conn.autocommit = True
            self.cur = conn.cursor()

        except Exception as e:
            print("Exception : ", e)
            self.status = False
            self.message = "Unable to connect with database."

    def _mask_account(self, account_id):
        """Mask card number as **** **** **** (fully masked, matches reference)."""
        return "**** **** ****"

    def _build_statement_pdf(self, pdf_path, **data):
        """Build credit card statement PDF - exact match to reference layout."""
        w, h = A4
        margin = 46
        bottom_margin = 80
        # Reference layout: right sidebar x=423 w=172; left main x=46 w=377
        frame_right = Frame(423, bottom_margin, 172, h - bottom_margin - 100, id='right')
        frame_left = Frame(margin, bottom_margin, 377, h - bottom_margin - 100, id='left')

        def draw_footer(canv, doc):
            canv.saveState()
            canv.setFont('Helvetica', 25)
            canv.drawCentredString(w/2, 80, "Duplicate - not valid for payments")
            canv.setFont('Helvetica', 8)
            canv.setFillColor(colors.grey)
            canv.drawCentredString(w/2, 60, f"-- {doc.page} of 2 --")
            canv.restoreState()

        doc = BaseDocTemplate(pdf_path, pagesize=A4, leftMargin=0, rightMargin=0, topMargin=0, bottomMargin=0)
        doc.addPageTemplates(PageTemplate(id='main', frames=[frame_right, frame_left], onPage=draw_footer))

        blue = colors.HexColor("#004877")
        white = colors.white
        body = ParagraphStyle('Body', fontName='Helvetica', fontSize=9, leading=11, spaceAfter=4)
        section_head = ParagraphStyle('Section', fontName='Helvetica-Bold', fontSize=11, backColor=blue, textColor=white, leftIndent=4, rightIndent=4, topPadding=6, bottomPadding=6, spaceAfter=8)
        right_title = ParagraphStyle('RightTitle', fontName='Helvetica-Bold', fontSize=12, alignment=2, spaceAfter=2)
        right_card = ParagraphStyle('RightCard', fontName='Helvetica', fontSize=10, alignment=2, textColor=colors.HexColor('#666666'), spaceAfter=20)

        currency = data.get("currency", "£")
        name = data.get("username", "Cardholder")
        if not name.startswith(("Mr ", "Mrs ", "Ms ", "Miss ", "Dr ")):
            name = f"Mr {name}" if " " not in name else name

        story = []
        # RIGHT COLUMN (sidebar) - flows first into right frame
        story.append(Paragraph(name, right_title))
        story.append(Paragraph(self._mask_account(data.get("credit_account_id")), right_card))
        story.append(Paragraph("Your account summary", section_head))
        story.append(Paragraph("Your new balance", body))
        story.append(Paragraph(f"{currency}{data.get('statement_balance', '0.00')}", ParagraphStyle('Bal', fontName='Helvetica-Bold', fontSize=9, alignment=2, spaceAfter=30)))
        story.append(Paragraph("Your payment details", section_head))
        due_date = data.get('due_date', '')
        due_day = str(due_date).split('-')[-1] if due_date else '25'
        story.append(Paragraph(f"Your Direct Debit payment of {currency}{data.get('minimum_amount_due', '0.00')}", body))
        story.append(Paragraph("will be taken on or just after", body))
        story.append(Paragraph(f"{due_day}. If you make additional", body))
        story.append(Paragraph("payments or get any refunds your", body))
        story.append(Paragraph("Direct Debit will still be taken. But", body))
        story.append(Paragraph("we won't take any Direct Debit", body))
        story.append(Paragraph("payment if your balance has been", body))
        story.append(Paragraph("cleared.", body))
        story.append(Spacer(1, 20))
        story.append(Paragraph("Your interest rates", section_head))
        story.append(Paragraph(f"APR: {data.get('apr_percent', 0)}%", body))
        story.append(Spacer(1, 20))
        story.append(Paragraph("Going abroad?", section_head))

        story.append(FrameBreak())

        # LEFT COLUMN (main)
        story.append(Paragraph("Minimum Payments", ParagraphStyle('LeftHead', fontName='Helvetica-Bold', fontSize=9, spaceAfter=6)))
        story.append(Paragraph("If you make only the minimum payment each month, it will take you longer and cost you more to clear your balance.", body))
        story.append(Spacer(1, 20))
        story.append(Paragraph("Using your card for foreign transactions", ParagraphStyle('LeftHead', fontName='Helvetica-Bold', fontSize=9, spaceAfter=6)))
        story.append(Paragraph("Now you can do more in the Capital One mobile app:", body))
        story.append(Paragraph("It's easier to manage your card online", body))
        story.append(Paragraph("Protect Your Identity", body))
        story.append(Spacer(1, 20))
        paid_in = data.get('total_payments', '0.00')
        try:
            bal = float(str(data.get('statement_balance', 0)).replace(',', ''))
            ob = float(str(data.get('opening_balance', 0)).replace(',', ''))
            ir = float(str(data.get('interest_amount', 0)).replace(',', ''))
            pm = float(str(data.get('total_payments', 0)).replace(',', ''))
            paid_out = f"{currency}{bal - ob - ir + pm:,.2f}"
        except (ValueError, TypeError):
            paid_out = f"{currency}{data.get('statement_balance', '0.00')}"
        tx_tbl = Table([
            ["Your transaction details", "Paid in", "Paid out"],
            ["", f"{currency}{paid_in}", paid_out]
        ], colWidths=[180, 60, 70])
        tx_tbl.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4a4a4a')),
            ('TEXTCOLOR', (0, 0), (-1, 0), white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('ALIGN', (1, 0), (2, 0), 'CENTER'),
            ('ALIGN', (1, 1), (2, 1), 'RIGHT'),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(tx_tbl)
        story.append(Paragraph("continued on next page...", ParagraphStyle('Small', fontName='Helvetica', fontSize=8, textColor=colors.grey, spaceAfter=20)))
        story.append(PageBreak())

        doc.build(story)

    def generate_and_upload_pdfs(self):
        fetch_sql = """
                    SELECT
                        ccms.credit_account_id,
                        ccms.last_statement_date,
                        ccms.next_statement_date,

                        COALESCE(ccms.opening_balance, 0)                AS opening_balance,
                        COALESCE(ccms.total_payments, 0)                 AS total_payments,
                        COALESCE(ccms.interest_amount_value, 0)          AS interest_amount_value,
                        COALESCE(ccms.statement_balance, 0)              AS statement_balance,
                        COALESCE(ccms.minimum_amount_due, 0)             AS minimum_amount_due,

                        COALESCE(ca.last_statement_balance, 0)           AS last_statement_balance,
                        ca.due_date,

                        COALESCE(ca.credit_limit, 0)                     AS credit_limit,
                        COALESCE(ca.cash_advance_limit, 0)               AS cash_advance_limit,

                        ca.statement_date,
                        ca.billing_cycle_day,

                        COALESCE(ca.apr_percent, 0)                      AS apr_percent,
                        ca.created_by                                    AS username

                    FROM credit_card_monthly_statement ccms
                    JOIN credit_account ca
                        ON ccms.credit_account_id = ca.credit_account_id

                    WHERE ccms.last_statement_date = CURRENT_DATE - INTERVAL '1 day';
                    """

        self.cur.execute(fetch_sql)
        rows = self.cur.fetchall()


        for row in rows:
            (
                credit_account_id,
                last_stmt_date,
                next_stmt_date,
                opening_balance,
                total_payments,
                interest_amt,
                stmt_balance,
                min_due,
                last_statement_balance,
                due_date,
                credit_limit,
                cash_advance_limit,
                statement_date,
                billing_cycle_day,
                apr_percent,
                username
            ) = row

            pdf_data = {
                "credit_account_id": credit_account_id,
                "last_statement_date": last_stmt_date,
                "next_statement_date": next_stmt_date,
                "opening_balance": f"{opening_balance:,.2f}",
                "statement_balance": f"{stmt_balance:,.2f}",
                "minimum_amount_due": f"{min_due:,.2f}",
                "total_payments": f"{total_payments:,.2f}",
                "interest_amount": f"{interest_amt:,.2f}",
                "last_statement_balance": f"{last_statement_balance:,.2f}",
                "due_date": due_date,
                "credit_limit": f"{credit_limit:,.2f}",
                "cash_advance_limit": f"{cash_advance_limit:,.2f}",
                "apr_percent": apr_percent,
                "username": username,
            }

            pdf_file = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
            pdf_file.close()
            self._build_statement_pdf(pdf_file.name, **pdf_data)

            # -------- upload to s3 ----------
            key = f"{credit_account_id}/{last_stmt_date}/statement.pdf"

            s3_client.upload_file(
                pdf_file.name,
                "anankai-credit-statement",
                key
            )

            # Clean up temp PDF
            try:
                os.unlink(pdf_file.name)
            except OSError:
                pass

            print("Uploaded:", key)

        
    def create(self):
        query = """
        INSERT INTO credit_card_monthly_statement (
            credit_account_id,
            last_statement_date,
            next_statement_date,
            due_date,
            opening_balance,
            total_payments,
            interest_amount_value,
            statement_balance,
            minimum_amount_due,
            s3_url
        )
        WITH base AS (
            SELECT
                ca.credit_account_id,
                ca.statement_date                       AS last_statement_date,
                ca.statement_date - INTERVAL '1 month' AS prev_statement_date,
                ca.next_statement_date,
                ca.due_date,
                COALESCE(ca.last_statement_balance, 0) AS opening_balance,
                c.card_id
            FROM credit_account ca
            JOIN cards c
                ON c.request_id = ca.request_id
            WHERE ca.account_status = 'active'
            AND ca.statement_date = CURRENT_DATE - INTERVAL '1 day'
        ),

        principal AS (
            SELECT
                b.credit_account_id,
                COALESCE(SUM(ct.amount_value), 0) AS principal_amount
            FROM base b
            LEFT JOIN card_transactions ct
                ON ct.card_id = b.card_id
            AND ct.credit_debit = 'DEBIT'
            AND ct.time >  b.prev_statement_date
            AND ct.time <= b.last_statement_date
            GROUP BY b.credit_account_id
        ),

        payments AS (
            SELECT
                b.credit_account_id,
                COALESCE(SUM(ct.amount_value), 0) AS total_payments
            FROM base b
            LEFT JOIN card_transactions ct
                ON ct.card_id = b.card_id
            AND ct.credit_debit = 'CREDIT'
            AND ct.time >  b.last_statement_date
            AND ct.time <= b.due_date
            GROUP BY b.credit_account_id
        ),

        interest AS (
            SELECT
                b.credit_account_id,
                COALESCE(SUM(d.daily_interest_amount), 0) AS interest_amount_value
            FROM base b
            LEFT JOIN credit_account_daily_ledger d
                ON d.credit_account_id = b.credit_account_id
            AND d.ledger_date >  b.prev_statement_date
            AND d.ledger_date <= b.last_statement_date
            AND d.is_interest_applicable = true
            GROUP BY b.credit_account_id
        ),

        final_calc AS (
            SELECT
                b.credit_account_id,
                b.last_statement_date,
                b.next_statement_date,
                b.due_date,
                b.opening_balance,
                pay.total_payments,
                i.interest_amount_value,

                /* Final statement balance */
                (
                    b.opening_balance
                    + p.principal_amount
                    + i.interest_amount_value
                    - pay.total_payments
                ) AS statement_balance
            FROM base b
            LEFT JOIN principal p ON p.credit_account_id = b.credit_account_id
            LEFT JOIN payments pay ON pay.credit_account_id = b.credit_account_id
            LEFT JOIN interest i ON i.credit_account_id = b.credit_account_id
        )

        SELECT
            f.credit_account_id,
            f.last_statement_date,
            f.next_statement_date,
            f.due_date,
            f.opening_balance,
            f.total_payments,
            f.interest_amount_value,
            f.statement_balance,

            /* ✅ Minimum Due Logic */
            LEAST(
                f.statement_balance,
                GREATEST(
                    ROUND(f.statement_balance * 0.05, 2),
                    300
                )
            ) AS minimum_amount_due,
            'https://anankai-credit-statement.s3.amazonaws.com/'
                || f.credit_account_id || '/'
                || f.last_statement_date || '/statement.pdf' AS s3_url

        FROM final_calc f;"""
        print("query", query)

        try:
            self.cur.execute(query)
            self.status = True
            self.generate_and_upload_pdfs()
            self.message = "Excecution successfull."
            
        except psycopg2.errors.UniqueViolation as e:
            print("UniqueViolation OCCUR: ", e)
            self.status = False
            self.message = "Application already exists."

        except Exception as e:
            print("### Exception", e) 
            self.status=False
            self.message = "Something went wrong please try later." 

        finally:
            try:
                pass
            except: 
                pass