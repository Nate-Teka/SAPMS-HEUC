'use client';
import React from "react";
import {
  ChevronsRight,
  ChevronsLeft,
  Bell,
  ChevronDown,
  LayoutGrid,
} from "lucide-react";
import { menuConfig, MenuItem, SubMenuItem } from "@/config/menu/menuConfig";
import { useRouter } from "next/navigation";

// --- Type Definitions ---
type HoverSubMenuProps = {
  title: string;
  items: SubMenuItem[];
  selected: string;
  setSelected: (id: string) => void;
  setHoveredMenu: (menu: string | null) => void;
  onNavigate: (path: string) => void;
};

type SidebarProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  userRole: string; // The user's role (e.g., 'INSTRUCTOR')
};

// --- Sub-Components ---
const HoverSubMenu: React.FC<HoverSubMenuProps> = ({
  title,
  items,
  selected,
  setSelected,
  setHoveredMenu,
  onNavigate,
}) => (
  <div
    className="absolute left-full top-0 ml-2 w-52 bg-white shadow-lg border border-gray-200 rounded-md py-2.5 z-50"
    onMouseEnter={() => setHoveredMenu(title.toLowerCase())}
    onMouseLeave={() => setHoveredMenu(null)}
  >
    <p className="text-[12px] uppercase font-semibold text-gray-500 px-3 mb-1.5 tracking-wide">
      {title}
    </p>
    {items.map((item) => (
      <button
        key={item.id}
        onClick={() => {
          setSelected(item.id);
          onNavigate(item.path);
        }}
        className={`block w-full text-left px-3 py-1.5 text-[13px] rounded-md ${
          selected === item.id
            ? "bg-gray-100 text-gray-900"
            : "hover:bg-gray-50 text-gray-700"
        }`}
      >
        {item.label}
      </button>
    ))}
  </div>
);

// --- Main Sidebar Component ---
export default function Sidebar({ isOpen, setIsOpen, userRole }: SidebarProps) {
  const router = useRouter();
  
  // Normalize userRole to uppercase to handle case insensitivity
  const normalizedRole = userRole.toUpperCase();
  
  // Get the correct menu items for the current user's role
  const menuItems = menuConfig[normalizedRole] || []; // Fallback to empty array if role not found

  // Safely initialize openMenus only if menuItems exist
  const initialOpenMenus = menuItems.length > 0 ? { [menuItems[0].id]: true } : {};

  const [openMenus, setOpenMenus] = React.useState<Record<string, boolean>>(initialOpenMenus);
  const [selected, setSelected] = React.useState(menuItems[0]?.subItems?.[0]?.id || "");
  const [hoveredMenu, setHoveredMenu] = React.useState<string | null>(null);

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Smooth resizing logic
  const [sidebarWidth, setSidebarWidth] = React.useState(256);
  const isResizingRef = React.useRef(false);

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const newWidth = Math.min(Math.max(e.clientX, 195), 360);
      requestAnimationFrame(() => {
        setSidebarWidth(newWidth);
      });
    };
    const handleMouseUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = "default";
      document.body.style.userSelect = "auto";
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const startResizing = () => {
    if (!isOpen) return;
    isResizingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  // If no menu items, show a fallback message (for debugging/scalability)
  if (menuItems.length === 0) {
    console.warn(`No menu items found for role: ${userRole}`);
    return (
      <aside className="bg-[#e5e9f0] border-r border-gray-300 h-screen flex flex-col relative" style={{ width: isOpen ? `${sidebarWidth}px` : "44px" }}>
        <div className="p-4 text-gray-500">No menu available for this role.</div>
      </aside>
    );
  }

  return (
    <aside
      style={{
        width: isOpen ? `${sidebarWidth}px` : "44px",
        transition: isResizingRef.current ? "none" : "width 0.2s ease-in-out",
      }}
      className="bg-[#e5e9f0] border-r border-gray-300 h-screen flex flex-col relative"
    >
      {/* Header */}
      <div className="px-2 pt-3">
        {isOpen ? (
          <div className="flex items-center justify-between w-full px-2 py-1.5">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-white/60 rounded border border-gray-100 shadow-sm text-gray-700">
                <LayoutGrid size={18} />
              </div>
              <span className="mt-1 text-[20px] font-bold text-black">SAPMS {normalizedRole.charAt(0) + normalizedRole.slice(1).toLowerCase()}</span>
            </div>
            <ChevronDown size={16} className="text-gray-500" />
          </div>
        ) : (
          <div className="flex items-center justify-center py-3">
            <div className="p-1 bg-white/60 rounded border border-gray-100 shadow-sm text-gray-900">
              <LayoutGrid size={18} />
            </div>
          </div>
        )}
        <div className="mt-auto px-1 -mx-3 mb-4">
          <div className="border-t border-gray-300 w-full" />
        </div>
      </div>

      {/* Menu */}
      <nav className={`flex-1 flex flex-col ${isOpen ? "mt-3 gap-1 pl-3" : "mt-3 items-center gap-1"}`}>
        {menuItems.map((menu) => {
          const MenuIcon = menu.icon;
          const isMenuOpen = !!openMenus[menu.id];

          return (
            <div
              key={menu.id}
              className={`relative w-full ${isOpen ? "" : "flex justify-center"}`}
              onMouseEnter={() => setHoveredMenu(menu.id)}
              onMouseLeave={() => setHoveredMenu(null)}
            >
              <button
                onClick={() => { if (isOpen && menu.collapsible) toggleMenu(menu.id); }}
                className={`${isOpen ? 'w-full flex items-center justify-between px-1.5 py-1.5' : 'inline-flex items-center justify-center p-1'} rounded-md transition-colors relative group cursor-pointer`}
                title={menu.label}
              >
                <div className={`flex items-center gap-2 ${isOpen ? 'justify-start w-full' : 'justify-center'}`}>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center justify-center w-6 h-6 rounded bg-white/60 border border-gray-100 shadow-sm text-gray-700">
                         <MenuIcon size={14} />
                      </div>
                      {isOpen && (
                        <span className="text-[13px] font-medium text-gray-700 group-hover:text-black">
                            {menu.label}
                        </span>
                      )}
                    </div>
                 
                  {isOpen && menu.collapsible && (
                     <ChevronDown size={14} className={`transition-transform text-gray-700 ${isMenuOpen ? "rotate-0" : "-rotate-90"}`} />
                  )}
                </div>
              </button>

              {/* Submenu */}
              {isOpen && isMenuOpen && menu.subItems && (
                <div className="mt-1 flex flex-col gap-0.5 pl-1.5 pr-2">
                  {menu.subItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelected(item.id);
                        handleNavigate(item.path);
                      }}
                      className={`relative flex items-center w-full text-left py-1.5 px-3 rounded-md transition text-[13px] ${ selected === item.id ? "bg-white/60 shadow-sm" : "hover:bg-white/50" }`}
                    >
                      <span className={`absolute left-1 top-1.5 bottom-1.5 w-0.5 rounded ${ selected === item.id ? "bg-[#3b82f6]" : "bg-transparent" }`} />
                      <span className="ml-3 text-gray-700">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Hover popup submenu */}
              {!isOpen && hoveredMenu === menu.id && menu.subItems && (
                <HoverSubMenu
                  title={menu.label}
                  items={menu.subItems}
                  selected={selected}
                  setSelected={setSelected}
                  setHoveredMenu={setHoveredMenu}
                  onNavigate={handleNavigate}
                />
              )}
            </div>
          );
        })}
      </nav>

     {/* Footer */}
      <div className="mt-auto px-3 -mx-3 mb-4">
        <div className="border-t border-gray-300 w-full" />
      </div>

      {/* Resize handle */}
      {isOpen && (
        <div
          onMouseDown={startResizing}
          className="absolute right-0 top-0 h-full w-1 cursor-col-resize bg-transparent hover:bg-gray-400/30 transition-colors z-10"
        />
      )}

      <div className={`px-3 pb-4 ${isOpen ? "flex items-center justify-between pl-2" : "flex flex-col items-center gap-2"}`}>
        {isOpen ? (
          <>
            <div className="flex items-center gap-2">
              <div className="ml-2 w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold text-sm">M</div>
              <div className="h-4 w-px bg-gray-300" />
            </div>
            <div className="flex items-center gap-2">
              <button className="text-gray-600 hover:text-gray-900 p-1 rounded-md bg-white/60 border border-gray-100 shadow-sm"><Bell size={13} /></button>
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 hover:text-gray-900 p-1 rounded-md bg-white/60 border border-[#e5e9f0] hover:bg-[#d7dae1]">
                {isOpen ? <ChevronsLeft size={14} /> : <ChevronsRight size={13} />}
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button className="text-gray-600 hover:text-gray-900 p-1 rounded-md bg-white/60 border border-gray-100 shadow-sm"><Bell size={13} /></button>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 hover:text-gray-900 p-1 rounded-md bg-white/60 border border-[#e5e9f0] hover:bg-[#d7dae1]"><ChevronsRight size={14} /></button>
            <div className="w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold text-sm">M</div>
          </div>
        )}
      </div>
    </aside>
  );
}