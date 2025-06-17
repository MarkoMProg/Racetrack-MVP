export function startTimer(durationInMinutes, onTick, onEnd){
    const endTime = Date.now() + durationInMinutes * 60 * 1000;

    const interval = setInterval(() => {
        const remainingTime = endTime - Date.now();
        if(remainingTime <= 0){
            clearInterval(interval); // clear the cache
            onTick(0); // update display
            onEnd(); // race is over
        }else{
            onTick(remainingTime); //update display
        }

    },1000)

    return () => clearInterval(interval);
}