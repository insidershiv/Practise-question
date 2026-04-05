import { useRef } from "react";

function useIsFirstRender () {
    const isFirstRender = useRef(false)
   
        if(isFirstRender){
            isFirstRender.current = false
            return true
        }
        return false
   
}
export default useIsFirstRender