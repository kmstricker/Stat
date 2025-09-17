/**
 * @file Define sections page for research paper generation
 * @description Allows users to provide context and instructions for each section of the research paper.
 * Displays selected correlations and provides form inputs for customizing paper content.
 * @requires React - For component functionality and hooks
 * @requires Next.js - For routing and navigation
 * @requires tRPC - For data fetching and mutations
 * @requires UI components - For form elements
 */

"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "~/components/providers/TRPCProvider";
import { TextArea } from "~/components/ui/TextArea";
import { Dropdown } from "~/components/ui/Dropdown";
import { PrimaryButton, SecondaryButton } from "~/components/ui/Button";
import { Spinner } from "~/components/ui/Spinner";
import { useNavigation } from "~/components/providers/NavigationProvider";
import { AppNavigation } from "~/components/ui/AppNavigation";
import { Logo } from "~/components/ui/Logo";

/**
 * Form data interface for paper sections
 */
interface PaperSections {
  title: string;
  abstract: string;
  introduction: string;
  methods: string;
  results: string;
  discussion: string;
  conclusion: string;
  citations: string;
}

/**
 * Citation format options
 */
const citationFormats = [
  { value: "APA", label: "APA (American Psychological Association)" },
  { value: "MLA", label: "MLA (Modern Language Association)" },
  { value: "NLM", label: "NLM (National Library of Medicine)" },
  { value: "AMA", label: "AMA (American Medical Association)" },
];

/**
 * Define sections page component
 * Provides interface for customizing research paper content before generation
 * 
 * @returns JSX.Element
 */
export default function DefineSectionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateNavigation } = useNavigation();
  
  // Get correlation IDs from URL parameters
  const correlationIdsParam = searchParams.get('correlations');
  const correlationIds = correlationIdsParam ? correlationIdsParam.split(',') : [];
  
  console.log("Define sections page - correlation IDs from URL:", correlationIds);
  console.log("URL param:", correlationIdsParam);

  // Form state
  const [sections, setSections] = useState<PaperSections>({
    title: "",
    abstract: "",
    introduction: "",
    methods: "",
    results: "",
    discussion: "",
    conclusion: "",
    citations: "",
  });
  const [citationFormat, setCitationFormat] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch selected correlations
  const { data: correlations, isLoading: correlationsLoading, error: correlationsError } = 
    api.correlation.getAll.useQuery();

  // Filter correlations based on selected IDs
  const selectedCorrelations = correlations?.filter(corr => correlationIds.includes(corr.id)) || [];

  // Paper generation mutation
  const generatePaperMutation = api.paper.generate.useMutation({
    onSuccess: (data) => {
      setIsGenerating(false);
      updateNavigation({ hasPaper: true, currentPaperId: data.paperId }); // Update navigation state
      toast.success("Paper generated successfully!");
      router.push(`/paper/${data.paperId}`);
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(`Failed to generate paper: ${error.message}`);
    },
  });

  // Pre-populate methods section with auto-generated content
  useEffect(() => {
    if (selectedCorrelations.length > 0 && !sections.methods) {
      const methodsText = `Statistical analysis was performed using AI-powered correlation analysis on veterinary case data. Data from ${selectedCorrelations.length} statistically significant correlation${selectedCorrelations.length !== 1 ? 's' : ''} were analyzed using advanced statistical methods. Significance was determined using p-values with α = 0.05 as the threshold for statistical significance. All correlations included in this study demonstrated p-values < 0.05, indicating statistically significant relationships between variables.`;
      
      setSections(prev => ({
        ...prev,
        methods: methodsText,
      }));
    }
  }, [selectedCorrelations, sections.methods]);

  /**
   * Handles form input changes
   */
  const handleSectionChange = (section: keyof PaperSections, value: string) => {
    setSections(prev => ({
      ...prev,
      [section]: value,
    }));
  };

  /**
   * Handles citation format change
   */
  const handleCitationFormatChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setCitationFormat(event.target.value);
  };

  /**
   * Handles paper generation
   */
  const handleGeneratePaper = () => {
    if (!citationFormat) {
      alert("Please select a citation format");
      return;
    }

    if (correlationIds.length === 0) {
      alert("No correlations selected");
      return;
    }

    console.log("Generating paper with:", {
      correlationIds,
      citationFormat,
      sectionsProvided: Object.keys(sections).filter(key => sections[key as keyof PaperSections]),
    });

    setIsGenerating(true);
    generatePaperMutation.mutate({
      correlationIds,
      citationFormat: citationFormat as "APA" | "MLA" | "NLM" | "AMA",
      sections: {
        abstract: sections.abstract || undefined,
        introduction: sections.introduction || undefined,
        methods: sections.methods || undefined,
        results: sections.results || undefined,
        discussion: sections.discussion || undefined,
        conclusion: sections.conclusion || undefined,
        citations: sections.citations || undefined,
      },
      title: sections.title || undefined,
    });
  };

  /**
   * Formats p-value for display
   */
  const formatPValue = (pValue: number): string => {
    if (pValue < 0.001) return "p < 0.001";
    if (pValue < 0.01) return "p < 0.01";
    return `p = ${pValue.toFixed(3)}`;
  };

  // Handle loading and error states
  if (correlationIds.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-4">No Correlations Selected</h1>
          <p className="text-text-secondary mb-6">Please select correlations from the stats page first.</p>
          <SecondaryButton onClick={() => router.push('/stats')}>
            Back to Stats
          </SecondaryButton>
        </div>
      </div>
    );
  }

  if (correlationsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-text-secondary">Loading correlations...</p>
        </div>
      </div>
    );
  }

  if (correlationsError || selectedCorrelations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text-primary mb-4">Error Loading Correlations</h1>
          <p className="text-text-secondary mb-6">
            {correlationsError?.message || "Selected correlations could not be found."}
          </p>
          <SecondaryButton onClick={() => router.push('/stats')}>
            Back to Stats
          </SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-surface border-b-4 border-primary/20 relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-primary/5 to-transparent"></div>
        
        <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-4 sm:py-6 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
            <div className="flex items-center gap-4">
              <Logo size="lg" />
              <div>
                <h1 className="text-3xl font-bold text-text-primary">
                  <span className="text-primary">Stat</span> Paper Setup
                </h1>
                <p className="text-text-secondary">
                  Define Paper Sections
                </p>
              </div>
            </div>
            
            {/* Progressive Navigation */}
            <AppNavigation />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-6 sm:py-8">
        {/* Selected Correlations */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Selected Correlations ({selectedCorrelations.length})
          </h2>
          <div className="bg-surface rounded-lg p-6 border border-border">
            <div className="space-y-4">
              {selectedCorrelations.map((correlation) => (
                <div key={correlation.id} className="p-4 bg-background rounded-lg border border-border">
                  <p className="text-text-primary font-medium mb-2">
                    {correlation.summary}
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm text-text-secondary">
                    <span>
                      <strong>Variables:</strong> {correlation.variable1} ↔ {correlation.variable2}
                    </span>
                    <span className="text-primary font-medium">
                      {formatPValue(correlation.pValue)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Paper Configuration */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Paper Configuration
          </h2>
          <div className="bg-surface rounded-lg p-6 border border-border space-y-6">
            {/* Title */}
            <TextArea
              id="title"
              label="Paper Title (Optional)"
              placeholder="Leave blank for AI to generate an appropriate title"
              value={sections.title}
              onChange={(e) => handleSectionChange('title', e.target.value)}
              rows={2}
              maxLength={200}
            />

            {/* Citation Format */}
            <Dropdown
              id="citationFormat"
              label="Citation Format"
              value={citationFormat}
              onChange={handleCitationFormatChange}
              options={citationFormats}
              placeholder="Select citation format"
              required
            />
          </div>
        </section>

        {/* Paper Sections */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            Paper Sections
          </h2>
          <div className="bg-surface rounded-lg p-6 border border-border space-y-6">
            <p className="text-text-secondary text-sm">
              Provide custom content for any section, or leave blank for AI to generate. 
              The AI will incorporate your input into a cohesive research paper.
            </p>

            <TextArea
              id="abstract"
              label="Abstract"
              placeholder="Provide custom abstract content or leave blank for AI generation"
              value={sections.abstract}
              onChange={(e) => handleSectionChange('abstract', e.target.value)}
              rows={4}
              maxLength={1000}
            />

            <TextArea
              id="introduction"
              label="Introduction"
              placeholder="Provide background and rationale or leave blank for AI generation"
              value={sections.introduction}
              onChange={(e) => handleSectionChange('introduction', e.target.value)}
              rows={6}
              maxLength={2000}
            />

            <TextArea
              id="methods"
              label="Methods"
              placeholder="Statistical methods and analysis approach"
              value={sections.methods}
              onChange={(e) => handleSectionChange('methods', e.target.value)}
              rows={6}
              maxLength={2000}
            />

            <TextArea
              id="results"
              label="Results"
              placeholder="Provide additional results context or leave blank for AI generation"
              value={sections.results}
              onChange={(e) => handleSectionChange('results', e.target.value)}
              rows={6}
              maxLength={2000}
            />

            <TextArea
              id="discussion"
              label="Discussion"
              placeholder="Provide interpretation and clinical significance or leave blank for AI generation"
              value={sections.discussion}
              onChange={(e) => handleSectionChange('discussion', e.target.value)}
              rows={6}
              maxLength={2000}
            />

            <TextArea
              id="conclusion"
              label="Conclusion"
              placeholder="Provide key findings summary or leave blank for AI generation"
              value={sections.conclusion}
              onChange={(e) => handleSectionChange('conclusion', e.target.value)}
              rows={4}
              maxLength={1000}
            />

            <TextArea
              id="citations"
              label="Citations"
              placeholder="Provide specific citations to include or leave blank for AI generation"
              value={sections.citations}
              onChange={(e) => handleSectionChange('citations', e.target.value)}
              rows={6}
              maxLength={3000}
            />
          </div>
        </section>

        {/* Generate Button */}
        <div className="flex justify-center">
          <PrimaryButton
            onClick={handleGeneratePaper}
            disabled={isGenerating || !citationFormat}
          >
            {isGenerating ? (
              <>
                <Spinner size="sm" />
                Generating Paper...
              </>
            ) : (
              "Generate Paper"
            )}
          </PrimaryButton>
        </div>
      </main>
    </div>
  );
}
