
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";

import {
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import {
  doc,
  getDoc
} from "firebase/firestore";

import {
  Package,
  Tags,
  Images,
  Percent,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Sparkles
} from "lucide-react";

import { auth, db } from "../firebase";
import "./AdminDashboard.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/admin/login", { replace: true });
        setCheckingAdmin(false);
        return;
      }

      try {
        const adminRef = doc(db, "admins", user.uid);
        const adminSnap = await getDoc(adminRef);

        if (adminSnap.exists() && adminSnap.data().role === "admin") {
          setIsAdmin(true);
        } else {
          await signOut(auth);
          navigate("/admin/login", { replace: true });
        }
      } catch (error) {
        console.error("Admin verification error:", error);
        await signOut(auth);
        navigate("/admin/login", { replace: true });
      } finally {
        setCheckingAdmin(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    {
      name: "Products",
      icon: Package,
      path: "/admin/products"
    },
    {
      name: "Categories",
      icon: Tags,
      path: "/admin/categories"
    },
    {
      name: "Product Offers",
      icon: Percent,
      path: "/admin/offers"
    },
    {
      name: "Gallery",
      icon: Images,
      path: "/admin/gallery"
    }
  ];

  const currentPage =
    menuItems.find((item) => item.path === location.pathname)?.name ||
    "Products";

  if (checkingAdmin) {
    return (
      <div className="admin-loading">
        <div className="admin-loading-logo">VA</div>
        <h3>ALLORA</h3>
        <span>Verifying Admin Access...</span>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="admin-dashboard">

      {mobileMenu && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-logo">VA</div>

          <div className="admin-brand-name">
            <h2>
              ALLORA <span> </span>
            </h2>
            <small>BEAUTY & LUXURY</small>
          </div>

          <button
            className="admin-mobile-close"
            onClick={() => setMobileMenu(false)}
            type="button"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-label">
          STORE MANAGEMENT
        </div>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.name}
                type="button"
                className={`admin-nav-item ${
                  active ? "active" : ""
                }`}
                onClick={() => {
                  navigate(item.path);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} strokeWidth={1.8} />

                <span>{item.name}</span>

                {active && (
                  <ChevronRight
                    size={16}
                    className="admin-nav-arrow"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-card">
            <Sparkles size={18} />
            <strong>ALLORA</strong>
            <span>
              Your beauty business, beautifully managed.
            </span>
          </div>

          <button
            className="admin-logout"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>

          <div className="admin-sidebar-footer">
            © 2026 ALLORA
          </div>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-mobile-toggle"
              onClick={() => setMobileMenu(true)}
              type="button"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="admin-breadcrumb">
                ALLORA / ADMINISTRATION
              </span>
              <h1>{currentPage}</h1>
            </div>
          </div>

          <div className="admin-profile">
            <div className="admin-profile-avatar">VA</div>
            <div className="admin-profile-info">
              <strong>Administrator</strong>
              <span>Store Manager</span>
            </div>
          </div>
        </header>

        <div className="admin-page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
