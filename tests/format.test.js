import { describe, it, expect } from 'vitest';
import { lab, first, last, starStr, nf, clsShort, rc, ovrClass, signed } from '../src/lib/format.js';

describe('format helpers', () => {
  it('labels slots', () => {
    expect(lab('WR-SL')).toBe('SLOT');
    expect(lab('PK')).toBe('K');
    expect(lab('PT')).toBe('P');
    expect(lab('QB')).toBe('QB');
  });
  it('splits names for cards', () => {
    expect(first('Mark Fletcher Jr.')).toBe('Mark');
    expect(last('Mark Fletcher Jr.')).toBe('Fletcher Jr.');
    expect(first('Prince')).toBe('');
    expect(last('Prince')).toBe('Prince');
  });
  it('draws stars and numbers', () => {
    expect(starStr(4)).toBe('★★★★☆');
    expect(starStr(0)).toBe('');
    expect(nf('3412')).toBe('3,412');
    expect(nf('6.4')).toBe('6.4');
    expect(nf('n/a')).toBe('n/a');
  });
  it('shortens class year', () => {
    expect(clsShort('RS JR')).toBe('RJR');
    expect(clsShort('SO')).toBe('SO');
    expect(clsShort(undefined)).toBe('');
  });
  it('colors ranks and ratings', () => {
    expect(rc(3)).toBe('a');
    expect(rc(20)).toBe('b');
    expect(rc(50)).toBe('c');
    expect(rc(101)).toBe('d');
    expect(rc(0)).toBe('');
    expect(ovrClass(90)).toBe('');
    expect(ovrClass(80)).toBe('y');
    expect(ovrClass(70)).toBe('g');
  });
  it('signs adjustments', () => {
    expect(signed(2)).toBe('+2');
    expect(signed(-3)).toBe('−3');
    expect(signed(0)).toBe('±0');
  });
});
