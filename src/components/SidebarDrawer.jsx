import { Icons } from './icons.jsx';

export function SidebarDrawer({
  open,
  onClose,
  activeView,
  activeTypeFilter,
  profile,
  siteSettings,
  historyCount,
  onNavigateFeedCategory,
  onNavigate,
  onOpenAddOpportunity,
  onSignOut,
}) {
  const discoveryItems = [
    {
      id: 'all-opps',
      label: 'Opportunities',
      icon: Icons.Compass,
      isActive: activeView === 'dashboard' && activeTypeFilter === 'all',
      onClick: () => onNavigateFeedCategory('all'),
    },
    {
      id: 'find-people',
      label: 'Find People',
      icon: Icons.Users,
      isActive: activeView === 'people',
      onClick: () => onNavigate('people'),
    },
    {
      id: 'find-hackathons',
      label: 'Find Hackathons',
      icon: Icons.Code2,
      isActive: activeView === 'dashboard' && activeTypeFilter === 'hackathon',
      onClick: () => onNavigateFeedCategory('hackathon'),
    },
    {
      id: 'internships',
      label: 'Internships',
      icon: Icons.Briefcase,
      isActive: activeView === 'dashboard' && activeTypeFilter === 'internship',
      onClick: () => onNavigateFeedCategory('internship'),
    },
  ];

  const workspaceItems = [
    { id: 'profile', label: 'Profile', icon: Icons.User },
    {
      id: 'history',
      label: historyCount > 0 ? `History (${historyCount})` : 'History',
      icon: Icons.History,
    },
    { id: 'resume', label: 'Resume', icon: Icons.FileText },
  ];

  if (profile?.role === 'admin') {
    workspaceItems.push({ id: 'admin', label: 'Admin', icon: Icons.Sliders });
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Workspace navigation"
        aria-hidden={!open}
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 bg-[#120C05]/95 backdrop-blur-xl border-r border-amber-900/40 flex flex-col justify-between overflow-y-auto transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-amber-900/35">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
              <span className="text-sm font-medium tracking-tight text-[#FFFBEB]">
                {siteSettings.site_name}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-1.5 text-[#D6C7B2] hover:text-[#FFFBEB] focus:outline-none focus-visible:ring-2"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>

          {profile && (
            <div className="px-6 py-4 border-b border-amber-900/35">
              <p className="text-sm font-medium text-[#FFFBEB]">{profile.full_name}</p>
              <p className="text-xs text-[#8C7A63] mt-0.5">
                {profile.course} · {profile.semester}
              </p>
            </div>
          )}

          <nav className="px-4 py-4 space-y-1">
            <p className="px-3 pb-1.5 text-[10px] uppercase tracking-[0.14em] text-[#8C7A63]">
              Discover
            </p>
            {discoveryItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.onClick();
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors text-left focus:outline-none focus-visible:ring-2 ${
                    item.isActive
                      ? 'text-[#FFFBEB] font-medium bg-amber-500/15 border-l-2 border-accent'
                      : 'text-[#D6C7B2] hover:text-[#FFFBEB] hover:bg-amber-950/40'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${item.isActive ? 'text-accent' : 'text-[#8C7A63]'}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-amber-900/35 space-y-1">
              <p className="px-3 pb-1.5 text-[10px] uppercase tracking-[0.14em] text-[#8C7A63]">
                Workspace
              </p>
              {workspaceItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm transition-colors text-left focus:outline-none focus-visible:ring-2 ${
                      isActive
                        ? 'text-[#FFFBEB] font-medium bg-amber-500/15'
                        : 'text-[#D6C7B2] hover:text-[#FFFBEB] hover:bg-amber-950/40'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${isActive ? 'text-accent' : 'text-[#8C7A63]'}`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 mt-3 border-t border-amber-900/35">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddOpportunity();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-accent font-medium hover:bg-amber-950/40 transition-colors text-left focus:outline-none focus-visible:ring-2"
              >
                <Icons.Plus className="w-4 h-4" />
                <span>Add Opportunity</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="px-6 py-5 border-t border-amber-900/35">
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="inline-flex items-center gap-2 text-sm text-[#D6C7B2] hover:text-[#FFFBEB] editorial-link focus:outline-none focus-visible:ring-2"
          >
            <Icons.LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
