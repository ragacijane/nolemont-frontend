import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import CategoriesView from '@/app/nolemont/view/CategoriesView';
import { nolemontApi } from '@/app/nolemont/api';

let mockPermissions = ['PERM_ALL'];
jest.mock('@/components/auth/CurrentUserProvider', () => ({
  useCurrentUser: () => ({
    currentUser: { role: { permissions: mockPermissions } },
  }),
}));
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

jest.mock('@/app/nolemont/api', () => {
  const resource = (rows: object[]) => ({
    list: jest.fn().mockResolvedValue(rows),
    create: jest.fn(),
    update: jest.fn().mockResolvedValue({}),
    remove: jest.fn(),
  });
  const option = (id: string, name: string) => ({
    id,
    code: id.toUpperCase(),
    name,
    description: '',
  });
  return {
    nolemontApi: {
      categories: resource([option('power', 'Pogonski alati')]),
      brands: resource([option('hilti', 'Hilti'), option('makita', 'Makita')]),
      powerSources: resource([option('battery', 'Akumulatorski')]),
      toolGroups: resource([]),
      toolTypes: resource([]),
      impactTypes: resource([]),
      toolCatalogConfig: {
        get: jest.fn().mockResolvedValue({
          groups: [],
          types: [],
          impactTypes: [],
          powerSources: [option('battery', 'Akumulatorski')],
        }),
      },
    },
  };
});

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
    expect(
      container.querySelectorAll('button[aria-label="Obriši"]')
    ).toHaveLength(editButtons.length);
  });

  it('lists brands with edit and delete actions', async () => {
    await clickText('Brendovi');
    expect(container.textContent).toContain('Makita');
    expect(container.textContent).toContain('Hilti');
    expect(
      container.querySelectorAll('button[aria-label="Izmeni"]')
    ).toHaveLength(2);
    expect(
      container.querySelectorAll('button[aria-label="Obriši"]')
    ).toHaveLength(2);
  });

  it('edits a brand through the dialog and sends it to the backend', async () => {
    await clickText('Brendovi');
    const [, makitaEdit] = Array.from(
      container.querySelectorAll('button[aria-label="Izmeni"]')
    );
    await act(async () => {
      makitaEdit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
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

    expect(nolemontApi.brands.update).toHaveBeenCalledWith('makita', {
      code: 'MAKITA',
      name: 'Makita Pro',
      description: '',
    });
  });

  it('offers no actions to a user who may only read the catalog', async () => {
    mockPermissions = ['PERM_CATALOG_READ'];
    await act(async () => root.render(<CategoriesView key="read-only" />));
    await flush();
    mockPermissions = ['PERM_ALL'];

    expect(container.textContent).toContain('Pogonski alati');
    expect(container.querySelector('button[aria-label="Izmeni"]')).toBeNull();
    expect(container.querySelector('button[aria-label="Obriši"]')).toBeNull();
    expect(container.textContent).not.toContain('Dodaj');
  });
});
