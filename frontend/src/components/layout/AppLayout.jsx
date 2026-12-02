import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import AddPurchaseModal from "../purchases/AddPurchaseModal";
import MessageGeneratorModal from "../messages/MessageGeneratorModal";

export default function AppLayout({ onGlobalPurchaseCreated }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalInitialTab, setAddModalInitialTab] = useState("manual");

  // Global AI Message Modal State
  const [messageModalState, setMessageModalState] = useState({
    isOpen: false,
    purchase: null,
    type: "return",
  });

  const location = useLocation();

  // Determine current page header details
  const getHeaderInfo = () => {
    const path = location.pathname;
    if (path === "/") {
      return {
        title: "Purchase Guardian",
        subtitle: "Keep your returns and warranties under control.",
      };
    }
    if (path === "/purchases") {
      return {
        title: "My Purchases",
        subtitle: "Manage all your purchases, return windows, and warranties.",
      };
    }
    if (path === "/urgent") {
      return {
        title: "Needs Attention",
        subtitle: "Purchases with important return or warranty deadlines.",
      };
    }
    if (path === "/knowledge-assistant") {
      return {
        title: "AI Knowledge Assistant",
        subtitle: "Ask questions about your uploaded warranty and return policy PDFs.",
      };
    }
    if (path.startsWith("/purchases/")) {
      return {
        title: "Purchase Details",
        subtitle: "Review policies, deadlines, and generate claims.",
      };
    }
    return {
      title: "WarrenTrack",
      subtitle: "AI Return & Warranty Guardian",
    };
  };

  const headerInfo = getHeaderInfo();

  const handleOpenAddPurchase = (initialTab = "manual") => {
    setAddModalInitialTab(initialTab);
    setAddModalOpen(true);
  };

  const handleOpenMessageModal = (purchase, type = "return") => {
    setMessageModalState({
      isOpen: true,
      purchase,
      type,
    });
  };

  const handleCloseMessageModal = () => {
    setMessageModalState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-black text-[#0F172A] dark:text-white flex transition-colors duration-200">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Container */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 min-h-screen">
        <Header
          title={headerInfo.title}
          subtitle={headerInfo.subtitle}
          onOpenSidebar={() => setSidebarOpen(true)}
          onAddPurchase={() => handleOpenAddPurchase("manual")}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Pass modal openers and reload triggers to page context */}
          <Outlet
            context={{
              onOpenAddPurchase: handleOpenAddPurchase,
              onOpenMessageModal: handleOpenMessageModal,
            }}
          />
        </main>
      </div>

      {/* Global Add Purchase Modal */}
      <AddPurchaseModal
        isOpen={addModalOpen}
        initialTab={addModalInitialTab}
        onClose={() => setAddModalOpen(false)}
        onPurchaseCreated={() => {
          if (onGlobalPurchaseCreated) onGlobalPurchaseCreated();
        }}
      />

      {/* Global Message Generation Modal */}
      <MessageGeneratorModal
        isOpen={messageModalState.isOpen}
        purchase={messageModalState.purchase}
        initialType={messageModalState.type}
        onClose={handleCloseMessageModal}
      />
    </div>
  );
}
