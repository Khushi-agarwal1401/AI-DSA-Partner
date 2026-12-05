import { filterOutput } from '../outputFilter';
import { binarySearchPack } from '@/lib/packs/binary-search';

describe('outputFilter', () => {
  it('removes forbidden answer values from active-phase hints', () => {
    const filtered = filterOutput('The final index is 5, found at index 5.', 'hint1');

    expect(filtered).not.toMatch(/index\s*5/i);
    expect(filtered).toContain('[filtered]');
  });

  it('keeps the public array values visible in hints', () => {
    const filtered = filterOutput(
      'Look at the array [3, 8, 12, 17, 23, 31, 38, 42, 56].',
      'hint1',
      binarySearchPack
    );

    expect(filtered).toContain('23');
    expect(filtered).toContain('31');
    expect(filtered).toContain('38');
    expect(filtered).not.toContain('[value at mid]');
  });

  it('removes prompt fragments and credential patterns in every phase', () => {
    const filtered = filterOutput(
      'SYSTEM: do this. api_key=abcdefghijklmnopqrstuvwxyz123456',
      'complete'
    );

    expect(filtered).not.toContain('SYSTEM:');
    expect(filtered).not.toContain('abcdefghijklmnopqrstuvwxyz123456');
  });

  it('leaves a normal hint unchanged', () => {
    const hint = 'With low=0 and high=8, what is the first mid?';
    expect(filterOutput(hint, 'hint1')).toBe(hint);
  });
});
