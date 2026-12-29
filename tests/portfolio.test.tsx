import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExperimentsPage } from '../src/app/pages/ExperimentsPage';
import { HomePage } from '../src/app/pages/HomePage';
import { OrbinetraCaseStudyPage } from '../src/app/pages/OrbinetraCaseStudyPage';
import { SureSavingsCaseStudyPage } from '../src/app/pages/SureSavingsCaseStudyPage';
import { SvasthNexisCaseStudyPage } from '../src/app/pages/SvasthNexisCaseStudyPage';
import { ADDITIONAL_GITHUB_REPOS, FLAGSHIP_PROJECTS } from '../src/data/projects';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/projects/svasthnexis"
          element={<SvasthNexisCaseStudyPage />}
        />
        <Route
          path="/projects/sure-savings"
          element={<SureSavingsCaseStudyPage />}
        />
        <Route
          path="/projects/orbinetra"
          element={<OrbinetraCaseStudyPage />}
        />
        <Route path="/experiments" element={<ExperimentsPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Portfolio fidelity and functionality', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('enforces exact flagship project order 01 SvasthNexis, 02 Sure Savings, 03 Orbinetra', () => {
    expect(FLAGSHIP_PROJECTS.map((p) => `${p.number}:${p.slug}`)).toEqual([
      '01:svasthnexis',
      '02:sure-savings',
      '03:orbinetra',
    ]);
  });

  it('renders all homepage sections in exact Stitch order', () => {
    const { container } = renderAt('/');
    const sections = Array.from(container.querySelectorAll('main > section')).map(
      (s) => s.id
    );
    expect(sections).toEqual([
      'home',
      'about',
      'skills',
      'projects',
      'more-projects',
      'approach',
      'education',
      'academic-results',
      'certificates',
      'resume',
      'contact',
    ]);
    expect(container.querySelector('footer')).toBeInTheDocument();
  });

  it('hides Student IDs by default and reveals verified academic identifiers only on toggle', () => {
    renderAt('/');
    expect(screen.queryByText('NIT/2024/0389')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', {
      name: /Student IDs: Hidden \(Default\)/i,
    });
    fireEvent.click(toggle);
    expect(toggle).toHaveTextContent('Student IDs: Visible');
    expect(screen.getByText('NIT/2024/0389')).toBeInTheDocument();
    expect(screen.getByText('430824010017')).toBeInTheDocument();
    expect(screen.getAllByText(/Pending Verification/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Not Fabricated/i)).toBeInTheDocument();
  });

  it('validates contact form inputs, sends via /api/contact, and preserves input on error', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    renderAt('/');
    const submitBtn = screen.getByRole('button', { name: /Send Message/i });

    // Empty form validation
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/Please complete all fields/i)
    ).toBeInTheDocument();

    // Invalid email validation
    fireEvent.change(screen.getByLabelText(/Name/i), {
      target: { value: 'Alex Developer' },
    });
    fireEvent.change(screen.getByLabelText(/^Email$/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.change(screen.getByLabelText(/Subject/i), {
      target: { value: 'Engineering Role' },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: 'Let us build something reliable together.' },
    });
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/valid email address/i)
    ).toBeInTheDocument();

    // Simulate backend SMTP auth error — tailored safe error & values preserved
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: false,
          error: 'Email service configuration needs attention. Please try again later.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      )
    );
    fireEvent.change(screen.getByLabelText(/^Email$/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/Unable to Send Your Message\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Email service configuration needs attention/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/i)).toHaveValue('Alex Developer');

    // Successful send clears form and displays exact confirmation
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          message: 'Your message has been sent successfully!',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    fireEvent.click(submitBtn);
    expect(
      await screen.findByText(/Your message has been sent successfully!/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Thank you for contacting me/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Name/i)).toHaveValue('');
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('links case studies in exact 01 -> 02 -> 03 sequence', () => {
    const { unmount } = renderAt('/projects/svasthnexis');
    expect(
      screen.getByRole('heading', { name: /SVASTHNEXIS\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Next: Project 02 — Sure Savings/i })
    ).toHaveAttribute('href', '/projects/sure-savings');
    unmount();

    const s2 = renderAt('/projects/sure-savings');
    expect(
      screen.getByRole('link', { name: /Prev: Project 01 — SvasthNexis/i })
    ).toHaveAttribute('href', '/projects/svasthnexis');
    expect(
      screen.getByRole('link', { name: /Next: Project 03 — Orbinetra/i })
    ).toHaveAttribute('href', '/projects/orbinetra');
    s2.unmount();

    renderAt('/projects/orbinetra');
    expect(
      screen.getByRole('link', { name: /Prev: Project 02 — Sure Savings/i })
    ).toHaveAttribute('href', '/projects/sure-savings');
  });

  it('filters additional non-duplicate GitHub repositories by language and search', () => {
    expect(
      ADDITIONAL_GITHUB_REPOS.some((r) =>
        ['SVASTHNEXIS', 'SURE-SAVINGS', 'ORBINETRA-THE-WORLD.-UNFILTERED'].includes(
          r.name
        )
      )
    ).toBe(false);

    renderAt('/experiments');
    expect(screen.getAllByRole('article')).toHaveLength(5);

    const filterGroup = screen.getByRole('group', {
      name: /Filter repositories by language/i,
    });
    fireEvent.click(within(filterGroup).getByRole('button', { name: 'Python' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);

    fireEvent.change(screen.getByLabelText(/Search repositories/i), {
      target: { value: 'ENTIVYRE' },
    });
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByText(/Amazon ML Challenge 2026/i)).toBeInTheDocument();
  });

  it('includes all six social links with Facebook added', () => {
    renderAt('/');
    expect(
      screen.getByRole('link', { name: /Facebook Profile/i })
    ).toHaveAttribute(
      'href',
      'https://www.facebook.com/profile.php?id=61564787617624'
    );
    expect(
      screen.getByRole('link', { name: /Instagram Profile/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /X Profile/i })
    ).toBeInTheDocument();
  });
});
