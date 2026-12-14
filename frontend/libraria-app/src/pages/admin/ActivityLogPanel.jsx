import { useEffect, useState } from 'react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import AlertText from '../../components/common/AlertText';
import {
  CheckCircleIcon,
  MagnifyingGlassIcon,
  XCircleIcon,
} from '@heroicons/react/20/solid';
import {
  BookOpenIcon,
  ClockIcon,
  CpuChipIcon,
  TagIcon,
  TrashIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';

const CATEGORY_NODE = {
  auth: { icon: UserIcon, circle: 'bg-[#4285F4]' },
  user: { icon: UserIcon, circle: 'bg-[#4285F4]' },
  book: { icon: BookOpenIcon, circle: 'bg-[#34A853]' },
  course: { icon: TagIcon, circle: 'bg-[#4285F4]' },
  ai_index: { icon: CpuChipIcon, circle: 'bg-[#F99A4B]' },
};

const ACTION_LABELS = {
  login: 'Account Sign In',
  login_failed: 'Accessing the Account Login',
  user_create: 'Create User Account',
  role_change: 'Update User Permission',
  status_change: 'Account Status Update',
  password_reset: 'Password Reset Process',
  csv_import: 'CSV Catalog Import',
  ai_reindex: 'AI Index Update',
  ai_reindex_failed: 'AI Index Update',
};

const STATUS_STYLE = {
  success: {
    ring: 'border-emerald-500',
    bar: 'bg-emerald-500',
  },
  failed: {
    ring: 'border-red-500',
    bar: 'bg-red-500',
  },
  info: {
    ring: 'border-[#4285F4]',
    bar: 'bg-[#4285F4]',
  },
};

// Format ISO string as "11-16-2023  4:27 pm"
const formatTimestamp = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();
  const time = d
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase();
  return `${mm}-${dd}-${yyyy}  ${time}`;
};

const PAGE_SIZE = 10;

const PaginationBar = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  const getPages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (page <= 3) return [1, 2, 3, '...', totalPages];
    if (page >= totalPages - 2) return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', page, '...', totalPages];
  };

  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="mr-2 text-[#8E8EA0]">
        Page {page} of {totalPages}
      </span>

      <button
        type="button"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full font-semibold text-[#251E36] hover:bg-gray-100 disabled:invisible"
      >
        «
      </button>

      {getPages().map((p, idx) =>
        p === '...' ? (
          <span
            key={`dots-${idx}`}
            className="flex h-8 w-8 items-center justify-center font-semibold text-[#8E8EA0]"
          >
            ...
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`flex h-8 w-8 items-center justify-center rounded-full font-semibold transition ${
              p === page
                ? 'bg-[#4E426D] text-white shadow-xs'
                : 'text-[#251E36] hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full font-semibold text-[#251E36] hover:bg-gray-100 disabled:invisible"
      >
        »
      </button>
    </div>
  );
};

const ALL_CATEGORIES = [
  { value: 'auth', label: 'Auth' },
  { value: 'user', label: 'Users' },
  { value: 'book', label: 'Books' },
  { value: 'course', label: 'Courses' },
  { value: 'ai_index', label: 'AI Index' },
];

const ActivityLogPanel = ({
  endpoint = '/api/admin/activity-logs',
  allowedCategories = ['auth', 'user', 'book', 'course', 'ai_index'],
}) => {

  const { authFetch } = useAuth();

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    const loadLogs = async () => {
      setIsLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({
          page: String(page),
          page_size: String(PAGE_SIZE),
        });
        if (search.trim()) params.set('search', search.trim());
        if (categoryFilter) params.set('category', categoryFilter);
        if (statusFilter) params.set('status', statusFilter);

        const data = await authFetch(`${endpoint}?${params.toString()}`, 'GET');
        if (!active) return;
        setLogs(data.items || []);
        setTotal(data.total || 0);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadLogs();
    return () => {
      active = false;
    };
  }, [endpoint, page, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      {/* Search bar (matches AdminUsersPage) */}
      <div className="flex items-center rounded-full border border-gray-200 bg-white p-1.5 shadow-xs">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search activity, user, or event..."
          className="w-full bg-transparent px-4 py-2 text-sm text-[#251E36] placeholder-[#8E8EA0] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setPage(1)}
          aria-label="Search"
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#4E426D] text-white shadow-xs transition hover:bg-[#3E3457]"
        >
          <MagnifyingGlassIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Page title (matches AdminUsersPage) */}
      <div>
        <h1 className="text-2xl font-bold text-[#251E36]">Activity log</h1>
        <p className="mt-1 text-xs text-[#8E8EA0]">
          Track authentication, user permission updates, catalog imports, and AI index runs.
        </p>
      </div>

      {/* Toolbar: count on left, filter on right */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-[#251E36]">All logs</h2>
          <span className="text-base font-semibold text-[#8E8EA0]">{total}</span>
        </div>

        <Menu as="div" className="relative">
          <MenuButton className="inline-flex h-9 items-center gap-2 px-3 text-xs font-semibold text-[#251E36] focus:outline-none">
            <svg
              className="h-4 w-4 text-[#251E36]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M3 6h18M7 12h10M10 18h4" />
            </svg>
            <span>{categoryFilter || statusFilter ? 'Filtered' : 'Filters'}</span>
          </MenuButton>

          <MenuItems className="absolute right-0 top-full z-50 mt-1.5 w-48 space-y-2 rounded-2xl border border-gray-200 bg-white p-2.5 shadow-lg focus:outline-none">
            <div>
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E8EA0]">
                Category
              </p>
              {[
                { value: '', label: 'All categories' },
                ...ALL_CATEGORIES.filter((c) => allowedCategories.includes(c.value)),
              ].map((opt) => (
                <MenuItem key={opt.label}>
                  <button
                    type="button"
                    onClick={() => setCategoryFilter(opt.value)}
                    className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left text-xs transition hover:bg-[#EFEAFC]/60 hover:font-semibold hover:text-[#4E426D] ${
                      categoryFilter === opt.value
                        ? 'bg-[#EFEAFC]/60 font-semibold text-[#4E426D]'
                        : 'font-medium text-[#251E36]'
                    }`}
                  >
                    {opt.label}
                  </button>
                </MenuItem>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-2">
              <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#8E8EA0]">
                Status
              </p>
              {[
                { value: '', label: 'All statuses' },
                { value: 'success', label: 'Success' },
                { value: 'failed', label: 'Failed' },
                { value: 'info', label: 'Info' },
              ].map((opt) => (
                <MenuItem key={opt.label}>
                  <button
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={`flex w-full items-center rounded-xl px-3 py-1.5 text-left text-xs transition hover:bg-[#EFEAFC]/60 hover:font-semibold hover:text-[#4E426D] ${
                      statusFilter === opt.value
                        ? 'bg-[#EFEAFC]/60 font-semibold text-[#4E426D]'
                        : 'font-medium text-[#251E36]'
                    }`}
                  >
                    {opt.label}
                  </button>
                </MenuItem>
              ))}
            </div>
          </MenuItems>
        </Menu>
      </div>

      {/* Error text */}
      <AlertText text={error} onClear={() => setError('')} />

      {/* Timeline */}
      {isLoading ? (
        <div className="py-12 text-center text-xs text-[#8E8EA0]">Loading activity logs...</div>
      ) : logs.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#8E8EA0]">
          No matching activity logs found.
        </div>
      ) : (
        <div className="relative pl-2">
          {/* Continuous vertical spine passing through all parent circles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-[28px] sm:left-[156px] w-px bg-gray-200"
          />

          <div className="space-y-8">
            {logs.map((event) => {
              const node = CATEGORY_NODE[event.category] || {
                icon: ClockIcon,
                circle: 'bg-[#4285F4]',
              };
              const isDestructive =
                event.status === 'failed' || event.action?.includes('delete');
              const Icon =
                isDestructive && event.action?.includes('delete') ? TrashIcon : node.icon;
              const circleColor = isDestructive ? 'bg-[#D9433E]' : node.circle;

              const steps =
                event.children && event.children.length > 0
                  ? event.children
                  : [
                      {
                        id: `self-${event.id}`,
                        title: event.actor_label
                          ? `The user "${event.actor_label}" — ${event.title}`
                          : event.title,
                        status: event.status,
                        details: event.details,
                        created_at: event.created_at,
                      },
                    ];

              const heading =
                event.children && event.children.length > 0
                  ? event.title
                  : ACTION_LABELS[event.action] || event.title;

              return (
                <div key={event.id} className="space-y-4">
                  {/* Parent Header Row */}
                  <div className="relative flex items-center">
                    <span className="hidden sm:block w-[128px] shrink-0 pr-4 text-right text-xs text-gray-500 whitespace-nowrap">
                      {formatTimestamp(event.created_at)}
                    </span>

                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-xs ${circleColor}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="pl-4 sm:pl-5">
                      <h3 className="text-sm font-semibold text-gray-900">{heading}</h3>
                      <span className="block text-[11px] text-gray-500 sm:hidden">
                        {formatTimestamp(event.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Child Steps Branching From the Spine */}
                  <div className="space-y-4">
                    {steps.map((step) => {
                      const st = STATUS_STYLE[step.status] || STATUS_STYLE.info;
                      const checks = Array.isArray(step.details?.checks)
                        ? step.details.checks
                        : null;

                      return (
                        <div key={step.id} className="space-y-2.5">
                          <div className="relative flex items-center pl-[148px]">
                            <span className="h-px w-8 shrink-0 bg-gray-200" />
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full border-[1.5px] bg-white ${st.ring}`}
                            />
                            <span className="w-[132px] shrink-0 px-3 text-xs text-gray-500 whitespace-nowrap">
                              {formatTimestamp(step.created_at)}
                            </span>

                            <div className="flex flex-1 items-stretch gap-3 rounded-sm bg-[#F3F4F6] px-3.5 py-2.5">
                              <span className={`w-[3px] shrink-0 rounded-full ${st.bar}`} />
                              <p className="text-xs leading-relaxed text-gray-700">
                                {step.title}
                              </p>
                            </div>
                          </div>

                          {checks && (
                            <div className="space-y-2">
                              {checks.map((chk, idx) => (
                                <div key={idx} className="relative flex items-center pl-[148px]">
                                  <span className="h-px w-44 shrink-0 bg-gray-200" />
                                  <span
                                    className={`h-2.5 w-2.5 shrink-0 rounded-full border-[1.5px] bg-white ${
                                      chk.ok ? 'border-emerald-500' : 'border-red-500'
                                    }`}
                                  />
                                  <span className="w-[132px] shrink-0 px-3 text-xs text-gray-500 whitespace-nowrap">
                                    {formatTimestamp(step.created_at)}
                                  </span>
                                  <div className="flex items-center gap-2 text-xs text-gray-700">
                                    {chk.ok ? (
                                      <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-500" />
                                    ) : (
                                      <XCircleIcon className="h-4 w-4 shrink-0 text-red-500" />
                                    )}
                                    <span>{chk.label}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom pagination (matches AdminUsersPage) */}
      <div className="flex justify-center pt-2 pb-4">
        <PaginationBar
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default ActivityLogPanel;