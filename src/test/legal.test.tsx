import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AppProviders } from "@/app/AppProviders";
import { AppShell } from "@/app/layouts/AppShell";
import HomePage from "@/features/home/HomePage";
import PrivacyPage from "@/features/legal/PrivacyPage";
import TermsPage from "@/features/legal/TermsPage";
import { initI18n } from "@/i18n";

function renderLegalApp(initialPath = "/") {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/" element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AppProviders>,
  );
}

describe("Legal Pages: Terms of Service & Privacy Policy", () => {
  beforeAll(async () => {
    await initI18n();
  });

  it("renders Terms and Privacy links in the footer and navigates to both pages", async () => {
    const user = userEvent.setup();
    renderLegalApp("/");

    const footer = screen.getByRole("contentinfo");
    const termsLink = within(footer).getByRole("link", { name: "Terms of Service" });
    const privacyLink = within(footer).getByRole("link", { name: "Privacy Policy" });

    expect(termsLink).toHaveAttribute("href", "/terms");
    expect(privacyLink).toHaveAttribute("href", "/privacy");

    await user.click(termsLink);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Terms of Service");
    expect(screen.getByRole("heading", { level: 2, name: "1. Acceptance of Terms" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "11. Changes to Terms & Governing Law" })).toBeInTheDocument();

    await user.click(within(footer).getByRole("link", { name: "Privacy Policy" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Privacy Policy");
    expect(screen.getByRole("heading", { level: 2, name: "1. Overview & Local-First Architecture" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "10. Policy Updates & Transparency" })).toBeInTheDocument();
  });

  it("supports switching between English and Vietnamese on Terms and Privacy pages", async () => {
    const user = userEvent.setup();
    renderLegalApp("/privacy");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Privacy Policy");

    const viButtons = screen.getAllByRole("button", { name: /Tiếng Việt/i });
    await user.click(viButtons[0]!);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Chính Sách Bảo Mật");
    expect(screen.getByText(/Nghị định 13\/2023\/NĐ-CP/i)).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    await user.click(within(footer).getByRole("link", { name: "Điều Khoản Dịch Vụ" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Điều Khoản Dịch Vụ");
    expect(screen.getByRole("heading", { level: 2, name: "1. Chấp Thuận Điều Khoản" })).toBeInTheDocument();

    // Switch back to English so global i18n state stays clean for other tests
    const enButtons = screen.getAllByRole("button", { name: /English/i });
    await user.click(enButtons[0]!);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Terms of Service");
  });

  it("renders the footer Credit section with personal website and social links", async () => {
    const user = userEvent.setup();
    renderLegalApp("/");

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText("Credits & Connect")).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: /Personal Website/i })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(within(footer).getByRole("link", { name: "GitHub" })).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "Facebook" })).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "Instagram" })).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "TikTok" })).toBeInTheDocument();

    const viButtons = screen.getAllByRole("button", { name: /Tiếng Việt/i });
    await user.click(viButtons[0]!);
    expect(within(footer).getByText("Credit & Kết Nối")).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: /Trang Cá Nhân/i })).toBeInTheDocument();

    const enButtons = screen.getAllByRole("button", { name: /English/i });
    await user.click(enButtons[0]!);
  });
});
