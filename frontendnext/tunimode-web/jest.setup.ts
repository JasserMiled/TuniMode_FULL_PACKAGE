import "@testing-library/jest-dom";

jest.mock("next/navigation", () => require("./tests/mocks/next-navigation"));

afterEach(() => {
  jest.clearAllMocks();
});
