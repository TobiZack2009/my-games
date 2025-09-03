
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import terser from '@rollup/plugin-terser';

export default {
  intro:"window.build=true",
  input: 'src/app.js',
  output: {
    file: '.tmp/bundle.js',
    format: 'iife',
    name: 'game',
  },
  plugins: [
    resolve(),
    commonjs(),
    terser(),
  ],
};
