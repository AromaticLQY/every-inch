/** 一份固定的活：读 100 万 token、写 10 万 token，按官网接口价要多少美元。思考过程也算输出，真用起来会更贵。 */
export const jobCost = (price: { input: number; output: number }) => price.input + price.output / 10;
export const money = (value: number) => `$${value < 1 ? value.toFixed(2) : value < 10 ? value.toFixed(1).replace(/\.0$/, "") : Math.round(value)}`;
