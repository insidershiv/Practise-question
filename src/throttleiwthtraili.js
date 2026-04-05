function throttle(func, delay) {
  let isThrottled = false;
  let lastArgs=null;
  let context=null
  return function (...args) {
    if (isThrottled){
        lastArgs=args;
        context=this;
        return;
    }
    func.apply(this, args)
    isThrottled = true
    setTimeout(() => {
       if(lastArgs){
        func.apply(context, lastArgs)
        lastArgs=null;
        context=null;
       }
      isThrottled = false
    }, delay)
  }
}

function test(param) {
  console.log('this is running', param);
}

const delayedFunc = throttle(test, 3000);
delayedFunc(3444)

delayedFunc(8878)
delayedFunc(494)
delayedFunc(442)
delayedFunc(5959)


