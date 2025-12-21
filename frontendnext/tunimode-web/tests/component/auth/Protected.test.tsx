import { render, screen } from "@testing-library/react";

import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import { clientUser } from "@/tests/fixtures";

jest.mock("@/src/context/AuthContext");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("Protected", () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it("prompts for authentication when user is missing", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthLoading: false,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    render(
      <Protected>
        <div>Secret</div>
      </Protected>
    );

    expect(
      screen.getByRole("heading", { name: /Espace protégé/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Connexion/i })).toBeInTheDocument();
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
  });

  it("renders children when user is authenticated", () => {
    mockUseAuth.mockReturnValue({
      user: clientUser,
      isAuthLoading: false,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    render(
      <Protected>
        <div>Authorized content</div>
      </Protected>
    );

    expect(screen.getByText("Authorized content")).toBeInTheDocument();
    expect(screen.queryByText(/Espace protégé/i)).not.toBeInTheDocument();
  });

  it("renders nothing while auth state is loading", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthLoading: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    const { container } = render(
      <Protected>
        <div>Hidden while loading</div>
      </Protected>
    );

    expect(container).toBeEmptyDOMElement();
  });
});
