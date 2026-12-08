const prices=Object.freeze([0,10,18,25,30]);
module.exports={prices,price:n=>Number.isInteger(n)&&n>=1&&n<=4?prices[n]:null};
