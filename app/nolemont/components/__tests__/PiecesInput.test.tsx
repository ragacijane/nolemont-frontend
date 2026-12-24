import { useState } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act, Simulate } from 'react-dom/test-utils';
import PiecesInput from '@/app/nolemont/components/PiecesInput';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let current: string[];
function Form() {
  const [values, setValues] = useState(['']);
  current = values;
  return (
    <PiecesInput
      serialTracked
      serialNumbers={values}
      quantity={1}
      onSerialNumbersChange={setValues}
      onQuantityChange={jest.fn()}
    />
  );
}

describe('PiecesInput', () => {
  let container: HTMLDivElement;
  let root: Root;
  const inputs = () => Array.from(container.querySelectorAll('input'));
  const type = (index: number, value: string) =>
    act(() => {
      const input = inputs()[index];
      input.value = value;
      Simulate.change(input);
    });
  const clickAdd = () =>
    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find(item => item.textContent === 'Dodaj serijski broj')
        ?.click();
    });

  beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    root = createRoot(container);
    act(() => root.render(<Form />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('opens and focuses a new input with the button', () => {
    type(0, 'SN1');
    clickAdd();

    expect(inputs()).toHaveLength(2);
    expect(document.activeElement).toBe(inputs()[1]);
    type(1, 'SN2');
    expect(current).toEqual(['SN1', 'SN2']);
    expect(container.textContent).toContain('Komada: 2');
  });

  it('opens the next input with Enter, but not from an empty one', () => {
    act(() => Simulate.keyDown(inputs()[0], { key: 'Enter' }));
    expect(inputs()).toHaveLength(1);

    type(0, 'SN1');
    act(() => Simulate.keyDown(inputs()[0], { key: 'Enter' }));
    expect(inputs()).toHaveLength(2);
  });

  it('spreads a pasted list and removes one input', () => {
    act(() =>
      Simulate.paste(inputs()[0], {
        clipboardData: { getData: () => 'SN1\r\nSN2\r\nSN3\r\n' },
      } as never)
    );
    expect(current).toEqual(['SN1', 'SN2', 'SN3']);

    act(() =>
      container
        .querySelector<HTMLButtonElement>('button[aria-label="Ukloni polje 2"]')
        ?.click()
    );
    expect(current).toEqual(['SN1', 'SN3']);
  });
});
