declare module 'potrace' {
  interface TraceOptions {
    turdSize?: number;
    optTolerance?: number;
    alphaMax?: number;
    threshold?: number;
  }
  function trace(input: Buffer | string, options: TraceOptions, cb: (err: Error | null, svg: string) => void): void;
  const potrace: { trace: typeof trace };
  export default potrace;
}
