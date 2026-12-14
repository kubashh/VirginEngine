// declarations

declare module "*.png" {
  const src: string;
  export default src;
}

declare module "*.md" {
  const html: string;
  export default html;
}
