declare module 'papaparse' {
  export interface ParseError {
    row?: number;
    message: string;
  }

  export interface ParseResult<T> {
    data: T[];
    errors: ParseError[];
    meta: any;
  }

  export interface PapaStatic {
    parse: (input: string, config?: any) => ParseResult<any>;
  }

  const Papa: PapaStatic;
  export default Papa;
}
declare module 'papaparse' {
  interface ParseError {
    row?: number;
    message: string;
  }

  interface ParseResult<T> {
    data: T[];
    errors: ParseError[];
    meta: any;
  }

  interface PapaStatic {
    parse: (input: string, config?: any) => ParseResult<any>;
  }

  const Papa: PapaStatic;
  export default Papa;
}
declare module 'papaparse' {
  interface ParseError {
    row?: number;
    message: string;
  }

  interface ParseResult<T> {
    data: T[];
    errors: ParseError[];
    meta: any;
  }

  interface PapaStatic {
    parse: (input: string, config?: any) => ParseResult<any>;
  }

  const Papa: PapaStatic;
  export default Papa;
}
