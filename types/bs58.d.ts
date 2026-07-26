declare module "bs58" {
  export function encode(data: Uint8Array | Buffer): string;
  export function decode(data: string): Buffer;
  export default { encode, decode };
}
