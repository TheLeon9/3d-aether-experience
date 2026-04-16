//=============================================================================
// glsl.d.ts — TypeScript type declaration for GLSL shader imports
//
// Tells the TypeScript compiler that any *.glsl file resolves to a
// default-exported string (the raw shader source loaded by raw-loader).
//=============================================================================

declare module '*.glsl' {
  const value: string;
  export default value;
}
