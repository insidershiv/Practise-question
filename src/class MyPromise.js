class MyPromise{
    constructor(callback){
        this.state="pending"
        // callback(this.resolve.bind(this),this.reject.bind(this));
        this.thenHandlers=[]
        this.catchHandlers=[]
        this.value=null
        this.reason=null
        try {
            callback(this.resolve.bind(this), this.reject.bind(this));
        } catch (error) {
            this.reject(error);
        }
    }
     resolve(value){
        if(this.state !== "pending") return
        this.state="fulfilled"
        this.value=value;
        this.thenHandlers.forEach(handler=>handler(value))

    }
    checkIfFunction(func){
        return typeof func == "function"
    }
     reject(reason){
        console.log('called rejct')
        console.log(this.thenHandlers)
        if(this.state !== "pending") return
        this.state="rejected"
        this.reason=reason
       this.catchHandlers.forEach(handler=>{handler(reason)})
    }
    then(thenCallback){
        return new MyPromise((resolve,reject)=>{
            console.log('called1')
            const handle = () =>{
                try {
                    const result = thenCallback(this.value)
                    resolve(result)
                }catch(error){
                    reject(error)
                }
            }
            if(this.state=='fulfilled'){
                console.log('as',this.reason)  
                handle()
            }
            else if(this.state=="rejected"){
                console.log(this.reason)
                reject(this.reason)
            }
            else{
                this.thenHandlers.push(handle)
            }
        })
    }
    catch(catchCallback){
        return new MyPromise((resolve,reject)=>{
            const handle = () =>{
                try {
                    const result = catchCallback(this.reason)
                    resolve(result)
                }catch(error){
                    reject(error)
                }
            }
            if(this.state==='rejected'){
                handle();
            }else{
                this.catchHandlers.push(handle)
            }
        })
    }
}

const p1 = new MyPromise((resolve,reject)=>{
    setTimeout(()=>{
        reject('success')
    },2000)
})
p1.then(val=>{console.log(val)}).catch(error=>console.log(error))