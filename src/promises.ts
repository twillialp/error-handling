
const myPromise = new Promise((resolve, _reject) => {
  setTimeout(() => {
    resolve("Got some Data!");
  }, 250);
});

myPromise.then((data) => console.log(data)).catch((e) => console.error(e));

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

const promise0 = new Promise((res, rej) => {
  setTimeout(rej, 100, "fast");
});
const promise1 = new Promise((resolve, reject) => {
  setTimeout(resolve, 500, "one");
});

const promise2 = new Promise((resolve, reject) => {
  setTimeout(resolve, 100, "two");
});

Promise.race([promise1, promise2, promise0]).then((value) => {
  console.log(value);

});

Promise.any([])
Promise.race([]) 