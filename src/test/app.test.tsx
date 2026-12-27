import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { initI18n } from "@/i18n";
import { AppProviders } from "@/app/AppProviders";
import { AppShell } from "@/app/layouts/AppShell";
import HomePage from "@/features/home/HomePage";
import { ModuleShellPage } from "@/features/shared/ModuleShellPage";
import NotFoundPage from "@/features/errors/NotFoundPage";
import { Button, IconButton } from "@/components/ui";

function renderAppAt(initialPath = "/") {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route
              path="photobooth"
              element={
                <ModuleShellPage
                  titleKey="home:entries.photobooth.title"
                  descriptionKey="home:entries.photobooth.description"
                />
              }
            />
            <Route
              path="studio"
              element={
                <ModuleShellPage
                  titleKey="home:entries.studio.title"
                  descriptionKey="home:entries.studio.description"
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AppProviders>,
  );
}

describe("Phase 04 Integration: AppShell, Navigation, Home, Modal & Accessibility", () => {
  beforeAll(async () => {
    await initI18n();
  });

  it("renders all Home sections including 6 featured frame concepts", () => {
    renderAppAt("/");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Make Your Christmas Memories.",
    );
    expect(screen.getByText("Classic Christmas")).toBeInTheDocument();
    expect(screen.getByText("Vintage Film")).toBeInTheDocument();
    expect(screen.getByText("Snowy Dream")).toBeInTheDocument();
    expect(screen.getByText("Cozy Winter")).toBeInTheDocument();
    expect(screen.getByText("Pink Christmas")).toBeInTheDocument();
    expect(screen.getByText("Midnight Christmas")).toBeInTheDocument();
    expect(
      screen.getByText("Your Personal Christmas Album, Kept on Your Device"),
    ).toBeInTheDocument();
    expect(screen.getByText("Send a Thoughtful Christmas Postcard")).toBeInTheDocument();
  });

  it("navigates via Home CTA and marks active navigation state", async () => {
    const user = userEvent.setup();
    renderAppAt("/");

    await user.click(screen.getByRole("link", { name: "Enter Photobooth" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Vintage Photobooth");

    const desktopNav = screen.getByRole("navigation", { name: "Main navigation" });
    const activeLink = within(desktopNav).getByRole("link", { name: "Photobooth" });
    expect(activeLink).toHaveAttribute("aria-current", "page");
  });

  it("switches language between en and vi in-place and updates <html lang>", async () => {
    const user = userEvent.setup();
    renderAppAt("/");

    const viButtons = screen.getAllByRole("button", { name: /Tiếng Việt/i });
    await user.click(viButtons[0]!);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Lưu Giữ Kỷ Niệm Giáng Sinh Của Bạn.",
    );
    expect(document.documentElement.lang).toBe("vi");

    const enButtons = screen.getAllByRole("button", { name: /English/i });
    await user.click(enButtons[0]!);
    expect(document.documentElement.lang).toBe("en");
  });

  it("opens and closes Mobile More drawer modal via button and Escape key", async () => {
    const user = userEvent.setup();
    renderAppAt("/");

    const moreButton = screen.getByRole("button", { name: "More" });
    expect(moreButton).toHaveAttribute("aria-expanded", "false");

    await user.click(moreButton);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("renders NotFoundPage for unknown routes", () => {
    renderAppAt("/unknown-corner");
    expect(screen.getByText("404")).toBeInTheDocument();
  });

  it("enforces accessible labels and loading busy states on Button & IconButton", () => {
    render(
      <div>
        <Button isLoading>Exporting</Button>
        <IconButton label="Close dialog">X</IconButton>
      </div>,
    );

    const btn = screen.getByRole("button", { name: "Exporting" });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");

    const iconBtn = screen.getByRole("button", { name: "Close dialog" });
    expect(iconBtn).toHaveAccessibleName("Close dialog");
  });
});
