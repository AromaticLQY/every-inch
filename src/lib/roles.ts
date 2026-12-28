/** 一步交给谁：平时聊天的、选出来的那款、换另一款、自己来。 */
export type StepRole = "chat" | "pick" | "swap" | "self";
export const roleOf = (tool: string): StepRole => /选出来|还是这一款|即梦/.test(tool) ? "pick" : /换另?一/.test(tool) ? "swap" : /聊天的 AI/.test(tool) ? "chat" : "self";
