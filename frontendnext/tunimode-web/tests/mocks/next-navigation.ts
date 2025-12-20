export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  prefetch: jest.fn(),
  refresh: jest.fn(),
  back: jest.fn(),
  forward: jest.fn(),
};

export const useRouter = () => mockRouter;
export const useSearchParams = () => new URLSearchParams();
export const useParams = () => ({});
export const usePathname = () => "/";
export const redirect = jest.fn();
