import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import CategoriesView from '@/app/nolemont/view/CategoriesView';
import { mockNolemontApi } from '@/app/nolemont/api/mockNolemontApi';

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const flush = () =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });

describe('CategoriesView', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(async () => {
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<CategoriesView />));
    await flush();
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  const clickText = async (text: string) => {
    const element = Array.from(
      container.querySelectorAll<HTMLElement>('[role="button"], button')
    ).find(node => node.textContent === text);
    expect(element).toBeDefined();
    await act(async () => {
      element?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await flush();
  };

  it('has no "Akcije" header text and offers Izmeni on power sources', async () => {
    await clickText('Izvori napajanja');
    expect(container.textContent).not.toContain('Akcije');
    const editButtons = container.querySelectorAll(
      'button[aria-label="Izmeni"]'
    );
    expect(editButtons.length).toBeGreaterThan(0);
    // Klasifikacije nemaju brisanje.
    expect(container.querySelector('button[aria-label="Obriši"]')).toBeNull();
  });

  it('lists brands with an edit action and no delete', async () => {
    await clickText('Brendovi');
    expect(container.textContent).toContain('Makita');
    expect(container.textContent).toContain('Hilti');
    expect(
      container.querySelectorAll('button[aria-label="Izmeni"]')
    ).toHaveLength(15);
    expect(container.querySelector('button[aria-label="Obriši"]')).toBeNull();
  });

  it('edits a brand through the dialog and persists it', async () => {
    await clickText('Brendovi');
    const [firstEdit] = Array.from(
      container.querySelectorAll('button[aria-label="Izmeni"]')
    );
    await act(async () => {
      firstEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const dialog = document.body.querySelector(
      '[role="dialog"]'
    ) as HTMLElement;
    expect(dialog.textContent).toContain('Izmeni stavku šifarnika');
    const nameInput = Array.from(
      dialog.querySelectorAll<HTMLInputElement>('input')
    ).find(input => input.value === 'Makita') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
      )?.set;
      setter?.call(nameInput, 'Makita Pro');
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const save = Array.from(dialog.querySelectorAll('button')).find(
      button => button.textContent === 'Sačuvaj'
    );
    await act(async () => {
      save?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await flush();

    expect((await mockNolemontApi.brands.list())[0].name).toBe('Makita Pro');
    expect(container.textContent).toContain('Makita Pro');
  });
});
