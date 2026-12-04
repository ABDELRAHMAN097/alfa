import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  loadLandingContent,
  saveLandingContent,
  DEFAULT_LANDING_CONTENT,
  normalizeTestimonialsSection,
} from "@/services/landingContentService";

const LandingContentContext = createContext(null);

export function LandingContentProvider({ children }) {
  const [content, setContent] = useState(() => ({
    ...DEFAULT_LANDING_CONTENT,
    testimonials: normalizeTestimonialsSection(
      DEFAULT_LANDING_CONTENT.testimonials
    ),
  }));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const refreshContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadLandingContent();
      setContent(data);
    } catch (err) {
      console.error("Error loading landing content:", err);
      setError(err?.message || "Failed to load landing content");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    loadLandingContent()
      .then((data) => {
        if (mounted) {
          setContent(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading landing content:", err);
        if (mounted) {
          setError(err?.message || "Failed to load landing content");
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const updateSection = useCallback(
    async (sectionKey, newSectionData) => {
      setSaving(true);
      setError(null);
      try {
        const mergedSection =
          sectionKey === "testimonials"
            ? normalizeTestimonialsSection({
                ...content[sectionKey],
                ...newSectionData,
              })
            : {
                ...content[sectionKey],
                ...newSectionData,
              };

        const updated = {
          ...content,
          [sectionKey]: mergedSection,
        };

        // Must await Firestore save before updating committed state or returning success
        const savedContent = await saveLandingContent(updated, sectionKey);
        setContent(savedContent);
        return { success: true, data: savedContent[sectionKey] };
      } catch (err) {
        console.error(`Failed to update section ${sectionKey}:`, err);
        setError(err?.message || `Failed to save ${sectionKey}`);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [content]
  );

  const resetSection = useCallback(
    async (sectionKey) => {
      if (!DEFAULT_LANDING_CONTENT[sectionKey]) return;
      return updateSection(sectionKey, DEFAULT_LANDING_CONTENT[sectionKey]);
    },
    [updateSection]
  );

  const value = useMemo(
    () => ({
      content,
      loading,
      saving,
      error,
      refreshContent,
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
    }),
    [content, loading, saving, error, refreshContent, updateSection, resetSection]
  );

  return (
    <LandingContentContext.Provider value={value}>
      {children}
    </LandingContentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLandingContent() {
  const context = useContext(LandingContentContext);
  if (!context) {
    return {
      content: DEFAULT_LANDING_CONTENT,
      loading: false,
      saving: false,
      error: null,
      refreshContent: async () => {},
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
