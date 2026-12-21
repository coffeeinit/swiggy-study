type Options = {
    retries?: number;
    interval?: number;
};

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function retryLoadableFn<R>(fn: () => Promise<R>, { retries = 2, interval = 200 }: Options = {}) {
    //This function takes input argument as fn and retry it after interval
    return new Promise<R>((resolve, reject) => {
        fn()
            .then(resolve)
            .catch(error => {
                setTimeout(() => {
                    if (retries === 0) {
                        reject(error);
                        return;
                    }

                    retryLoadableFn(fn, {
                        retries: retries - 1,
                        interval: interval,
                    }).then(resolve, reject);
                }, interval);
            });
    });
}
