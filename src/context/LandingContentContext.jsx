import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  loadLandingContent,
  saveLandingContent,
  DEFAULT_LANDING_CONTENT,
} from "@/services/landingContentService";

const LandingContentContext = createContext(null);

export function LandingContentProvider({ children }) {
  const [content, setContent] = useState(DEFAULT_LANDING_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    loadLandingContent()
      .then((data) => {
        if (mounted) {
          setContent(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading landing content:", err);
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const updateSection = useCallback(async (sectionKey, newSectionData) => {
    setSaving(true);
    try {
      setContent((prev) => {
        const updated = {
          ...prev,
          [sectionKey]: {
            ...prev[sectionKey],
            ...newSectionData,
          },
        };
        // Asynchronously persist
        saveLandingContent(updated).catch(console.warn);
        return updated;
      });
      return { success: true };
    } catch (error) {
      console.error(`Failed to update section ${sectionKey}:`, error);
      throw error;
    } finally {
      setSaving(false);
    }
  }, []);

  const resetSection = useCallback(async (sectionKey) => {
    if (!DEFAULT_LANDING_CONTENT[sectionKey]) return;
    return updateSection(sectionKey, DEFAULT_LANDING_CONTENT[sectionKey]);
  }, [updateSection]);

  const value = {
    content,
    loading,
    saving,
    updateSection,
    resetSection,
    heroLogo: content.heroLogo,
    quickCards: content.quickCards,
    aboutUs: content.aboutUs,
    services: content.services,
    doctors: content.doctors,
    testimonials: content.testimonials,
    branches: content.branches,
    footer: content.footer,
  };

  return (
    <LandingContentContext.Provider value={value}>
      {children}
    </LandingContentContext.Provider>
  );
}

export function useLandingContent() {
  const context = useContext(LandingContentContext);
  if (!context) {
    // Return fallback default values if rendered outside provider
    return {
      content: DEFAULT_LANDING_CONTENT,
      loading: false,
      saving: false,
      updateSection: async () => {},
      resetSection: async () => {},
      heroLogo: DEFAULT_LANDING_CONTENT.heroLogo,
      quickCards: DEFAULT_LANDING_CONTENT.quickCards,
      aboutUs: DEFAULT_LANDING_CONTENT.aboutUs,
      services: DEFAULT_LANDING_CONTENT.services,
      doctors: DEFAULT_LANDING_CONTENT.doctors,
      testimonials: DEFAULT_LANDING_CONTENT.testimonials,
      branches: DEFAULT_LANDING_CONTENT.branches,
      footer: DEFAULT_LANDING_CONTENT.footer,
    };
  }
  return context;
}
