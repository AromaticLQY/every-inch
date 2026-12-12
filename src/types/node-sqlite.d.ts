declare module 'node:sqlite' {
 export type SQLInputValue = null | number | bigint | string | Uint8Array;
 export class DatabaseSync {constructor(path:string,options?:{readOnly?:boolean;timeout?:number});isTransaction:boolean;exec(sql:string):void;prepare(sql:string):StatementSync;close():void;}
 export class StatementSync {get(...params:SQLInputValue[]):Record<string,unknown>|undefined;all(...params:SQLInputValue[]):Record<string,unknown>[];run(...params:SQLInputValue[]):{changes:number|bigint;lastInsertRowid:number|bigint};}
 export function backup(source:DatabaseSync,path:string):Promise<void>;
}
