//🔥 write a compute function which works like
// compute().lacs(15).crore(12).crore(8).lacs(2).thousand(4).value() ---> some number like 150002235

function compute(){
    let total = 0;
   
    return {
        lacs(val){
            total+=val*100000
            return this;
        },
        crore(val){
            total+=val*10000000
            return this;
        },
        thousand(val){
            total+=val*1000
            return this;
        },
        value:()=>total

    }
    
    
}
console.log(compute().lacs(15).crore(12))
