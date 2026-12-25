import React, { useState, useEffect } from 'react';
import {
  Dna,
  Search,
  ExternalLink,
  BookOpen,
  Pill,
  Sparkles,
  Layers,
  FileCheck,
  CheckCircle,
  XCircle,
  Download,
  Info,
  Loader2,
} from 'lucide-react';
import { ProteinData, ChemicalData, LiteratureArticle, StudentProfile } from '../types/campus';

interface ScienceWorkbenchViewProps {
  profile: StudentProfile;
  onAskCampusAboutProtein?: (gene: string) => void;
}

export const ScienceWorkbenchView: React.FC<ScienceWorkbenchViewProps> = ({
  profile,
  onAskCampusAboutProtein,
}) => {
  const isAr = profile.language === 'ar';

  const [activeSubTab, setActiveSubTab] = useState<'alphafold' | 'chemicals' | 'literature'>('alphafold');

  // Protein state
  const [proteinQuery, setProteinQuery] = useState('TP53');
  const [proteinData, setProteinData] = useState<ProteinData | null>(null);
  const [isProteinLoading, setIsProteinLoading] = useState(false);

  // Chemical state
  const [chemicalQuery, setChemicalQuery] = useState('Imatinib');
  const [chemicalData, setChemicalData] = useState<ChemicalData | null>(null);
  const [isChemicalLoading, setIsChemicalLoading] = useState(false);

  // Literature state
  const [litQuery, setLitQuery] = useState('AlphaFold protein structure prediction');
  const [articles, setArticles] = useState<LiteratureArticle[]>([]);
  const [isLitLoading, setIsLitLoading] = useState(false);

  // Fetch protein
  const fetchProtein = async (gene: string) => {
    setIsProteinLoading(true);
    try {
      const res = await fetch(`/api/science/protein?q=${encodeURIComponent(gene)}`);
      const data = await res.json();
      if (data.success && data.protein) {
        setProteinData(data.protein);
      }
    } catch (e) {
      console.warn('Error fetching protein:', e);
    } finally {
      setIsProteinLoading(false);
    }
  };

  // Fetch chemical
  const fetchChemical = async (compound: string) => {
    setIsChemicalLoading(true);
    try {
      const res = await fetch(`/api/science/chemical?q=${encodeURIComponent(compound)}`);
      const data = await res.json();
      if (data.success && data.chemical) {
        setChemicalData(data.chemical);
      }
    } catch (e) {
      console.warn('Error fetching chemical:', e);
    } finally {
      setIsChemicalLoading(false);
    }
  };

  // Fetch literature
  const fetchLiterature = async (q: string) => {
    setIsLitLoading(true);
    try {
      const res = await fetch(`/api/science/literature?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.success && data.articles) {
        setArticles(data.articles);
      }
    } catch (e) {
      console.warn('Error fetching literature:', e);
    } finally {
      setIsLitLoading(false);
    }
  };

  useEffect(() => {
    fetchProtein('TP53');
    fetchChemical('Imatinib');
    fetchLiterature('AlphaFold protein structure prediction');
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-slate-900 via-teal-950/60 to-slate-900 p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Dna className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isAr ? 'منصة البحث العلمي الحيوي • Science Skills' : 'DeepMind Bioscience & Molecular Scout'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              {isAr ? 'مستكشف البروتينات والمركبات والأوراق البحثية' : 'Structural Biology & Drug Discovery Workbench'}
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-300">
              {isAr
                ? 'استكشف تنبؤات AlphaFold 3 ثلاثية الأبعاد، وتحليل درجات ثقة pLDDT، وبيانات UniProt، ومركبات PubChem الدوائية، وأوراق PubMed المعتمدة.'
                : 'Interactive structural biology suite powered by AlphaFold DB, UniProtKB, PubChem drug analysis, and Europe PMC biomedical citations.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300 font-mono">
              Course: BIO304
            </span>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="mt-5 flex gap-2 border-t border-slate-800/80 pt-4">
          {[
            { id: 'alphafold', labelAr: 'البروتينات و AlphaFold DB', labelEn: 'AlphaFold DB & UniProt', icon: Layers },
            { id: 'chemicals', labelAr: 'المركبات واكتشاف الأدوية', labelEn: 'Chemicals & PubChem', icon: Pill },
            { id: 'literature', labelAr: 'الأوراق البحثية (Europe PMC)', labelEn: 'PubMed & Literature', icon: BookOpen },
          ].map((sub) => {
            const Icon = sub.icon;
            const isActive = activeSubTab === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => setActiveSubTab(sub.id as any)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                    : 'border border-slate-700 bg-slate-800/70 text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{isAr ? sub.labelAr : sub.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: ALPHAFOLD & PROTEIN EXPLORER */}
      {activeSubTab === 'alphafold' && (
        <div className="space-y-6">
          {/* Search Bar + Quick Chips */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchProtein(proteinQuery);
              }}
              className="relative flex-1 max-w-md"
            >
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={proteinQuery}
                onChange={(e) => setProteinQuery(e.target.value)}
                placeholder={isAr ? 'ابحث باسم الجين أو رمز UniProt (مثلاً TP53, EGFR)...' : 'Search Gene or UniProt ID (e.g. TP53, EGFR, BRCA1)...'}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </form>

            {/* Quick Try Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400">Quick:</span>
              {['TP53', 'EGFR', 'BRCA1', 'PCSK9', 'INSULIN'].map((chip) => (
                <button
                  key={chip}
                  onClick={() => {
                    setProteinQuery(chip);
                    fetchProtein(chip);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    proteinData?.geneName === chip
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'border border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {isProteinLoading ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-400" />
              <p className="mt-3 text-xs sm:text-sm text-slate-300">
                {isAr ? 'جاري جلب بنية البروتين وبيانات AlphaFold DB...' : 'Retrieving AlphaFold DB structure & UniProt metadata...'}
              </p>
            </div>
          ) : proteinData ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Protein Details & pLDDT Confidence */}
              <div className="lg:col-span-2 space-y-6">
                {/* Protein Identity Card */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-mono font-bold text-emerald-300 border border-emerald-500/30">
                          {proteinData.accession}
                        </span>
                        <h3 className="text-lg font-bold text-white">{proteinData.geneName}</h3>
                        <span className="text-xs text-slate-400">• {proteinData.organism}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-slate-300 mt-1">
                        {proteinData.recommendedName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300 border border-indigo-500/30">
                        [Predicted by AlphaFold DB]
                      </span>
                    </div>
                  </div>

                  {/* Biological Function */}
                  <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                      <Info className="h-3.5 w-3.5" />
                      <span>{isAr ? 'الوظيفة الحيوية (UniProtKB):' : 'Biological Function (UniProtKB):'}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {proteinData.function}
                    </p>
                  </div>

                  {/* 4-Band AlphaFold pLDDT Confidence Breakdown (Canonical Science Palette) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {isAr ? 'مقياس ثقة AlphaFold pLDDT (الألوان المعتمدة عالمياً)' : 'Canonical AlphaFold pLDDT Confidence Scale'}
                      </h4>
                      <span className="text-xs text-slate-400">Length: {proteinData.sequenceLength} aa</span>
                    </div>

                    {/* Multi-Band Progress Bar */}
                    <div className="h-4 w-full overflow-hidden rounded-full flex shadow-inner border border-slate-700">
                      <div
                        style={{ width: `${proteinData.plddtScores.veryHigh}%`, backgroundColor: '#0053D6' }}
                        title={`Very High (>90): ${proteinData.plddtScores.veryHigh}%`}
                      />
                      <div
                        style={{ width: `${proteinData.plddtScores.confident}%`, backgroundColor: '#65CBF3' }}
                        title={`Confident (70-90): ${proteinData.plddtScores.confident}%`}
                      />
                      <div
                        style={{ width: `${proteinData.plddtScores.low}%`, backgroundColor: '#FFDB13' }}
                        title={`Low (50-70): ${proteinData.plddtScores.low}%`}
                      />
                      <div
                        style={{ width: `${proteinData.plddtScores.veryLow}%`, backgroundColor: '#FF7D45' }}
                        title={`Very Low (<50): ${proteinData.plddtScores.veryLow}%`}
                      />
                    </div>

                    {/* Legend */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-2 border border-slate-800">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: '#0053D6' }} />
                        <div>
                          <div className="font-semibold text-white">Very High ({'>'}90)</div>
                          <div className="text-[11px] text-slate-400">{proteinData.plddtScores.veryHigh}% residue</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-2 border border-slate-800">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: '#65CBF3' }} />
                        <div>
                          <div className="font-semibold text-white">Confident (70-90)</div>
                          <div className="text-[11px] text-slate-400">{proteinData.plddtScores.confident}% residue</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-2 border border-slate-800">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: '#FFDB13' }} />
                        <div>
                          <div className="font-semibold text-white">Low (50-70)</div>
                          <div className="text-[11px] text-slate-400">{proteinData.plddtScores.low}% residue</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg bg-slate-800/50 p-2 border border-slate-800">
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: '#FF7D45' }} />
                        <div>
                          <div className="font-semibold text-white">Very Low ({'<'}50)</div>
                          <div className="text-[11px] text-slate-400">{proteinData.plddtScores.veryLow}% (IDR)</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Col: Structure Download & 3D Links & Campus Chat Prompt */}
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Download className="h-4 w-4 text-emerald-400" />
                    <span>{isAr ? 'ملفات البنية والإحداثيات' : 'Structure Coordinate Files'}</span>
                  </h4>

                  <div className="space-y-2 text-xs">
                    <a
                      href={proteinData.alphafoldCifUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-200 hover:border-emerald-500 transition"
                    >
                      <span>AlphaFold mmCIF (.cif)</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>

                    <a
                      href={proteinData.alphafoldPdbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-200 hover:border-emerald-500 transition"
                    >
                      <span>AlphaFold Legacy PDB (.pdb)</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>

                    <a
                      href={`https://www.rcsb.org/structure/${proteinData.pdbId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-slate-200 hover:border-emerald-500 transition"
                    >
                      <span>RCSB Experimental PDB: {proteinData.pdbId}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                  </div>

                  <button
                    onClick={() =>
                      onAskCampusAboutProtein?.(
                        `اشرحلي تفاصيل بنية ${proteinData.geneName} (${proteinData.accession})، ودور الـ Core Domain في الطفرات السرطانية.`
                      )
                    }
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/30 hover:from-emerald-500 hover:to-teal-500 transition"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{isAr ? 'تحليل متقدم مع وكيل العلوم في الشات' : 'Deep Analysis in Campus Chat'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* TAB 2: CHEMICALS & PUBCHEM DRUG DISCOVERY */}
      {activeSubTab === 'chemicals' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchChemical(chemicalQuery);
              }}
              className="relative flex-1 max-w-md"
            >
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={chemicalQuery}
                onChange={(e) => setChemicalQuery(e.target.value)}
                placeholder={isAr ? 'ابحث عن مركب دوائي (Imatinib, Aspirin, Doxorubicin)...' : 'Search Chemical or Drug (e.g. Imatinib, Aspirin)...'}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400">Quick:</span>
              {['Imatinib', 'Aspirin', 'Doxorubicin'].map((chip) => (
                <button
                  key={chip}
                  onClick={() => {
                    setChemicalQuery(chip);
                    fetchChemical(chip);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    chemicalData?.name.includes(chip)
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'border border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {chemicalData && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono text-cyan-400 font-bold">PubChem CID: {chemicalData.cid}</span>
                    <h3 className="text-xl font-bold text-white mt-0.5">{chemicalData.name}</h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">Formula: {chemicalData.molecularFormula} • MW: {chemicalData.molecularWeight} g/mol</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                    [PubChem Curated]
                  </span>
                </div>

                {/* SMILES */}
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-400">Canonical SMILES:</div>
                  <div className="rounded-lg bg-slate-950 p-2.5 text-xs font-mono text-cyan-300 break-all border border-slate-800">
                    {chemicalData.smiles}
                  </div>
                </div>

                {/* Mechanism */}
                <div className="rounded-xl border border-slate-800 bg-slate-800/40 p-3.5 space-y-1">
                  <div className="text-xs font-semibold text-amber-400">{isAr ? 'آلية العمل (Mechanism of Action):' : 'Mechanism of Action:'}</div>
                  <p className="text-xs sm:text-sm text-slate-300">{chemicalData.mechanism}</p>
                </div>

                {/* Indications */}
                <div>
                  <div className="text-xs font-semibold text-slate-400 mb-2">{isAr ? 'دواعي الاستعمال:' : 'Approved Clinical Indications:'}</div>
                  <div className="flex flex-wrap gap-2">
                    {chemicalData.indications.map((ind, i) => (
                      <span key={i} className="rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-300 border border-indigo-500/30">
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Lipinski Rule of 5 Evaluation */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <FileCheck className="h-4 w-4 text-cyan-400" />
                    <span>Lipinski Rule of 5</span>
                  </h4>
                  {chemicalData.lipinski.ruleOfFivePass ? (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle className="h-3.5 w-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-semibold text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Violations
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                    <span className="text-slate-400">Molecular Weight {'<'} 500 Da</span>
                    <span className={chemicalData.lipinski.mwCheck ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                      {chemicalData.molecularWeight} Da
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                    <span className="text-slate-400">LogP {'<'} 5</span>
                    <span className="text-emerald-400 font-semibold">{chemicalData.lipinski.logP}</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                    <span className="text-slate-400">H-Bond Donors {'<='} 5</span>
                    <span className="text-emerald-400 font-semibold">{chemicalData.lipinski.hBondDonors}</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                    <span className="text-slate-400">H-Bond Acceptors {'<='} 10</span>
                    <span className="text-emerald-400 font-semibold">{chemicalData.lipinski.hBondAcceptors}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
                  {chemicalData.lipinski.ruleOfFivePass
                    ? 'Evaluated as drug-like with high oral bioavailability potential.'
                    : 'Exceeds standard molecular weight / polar bounds; indicates potential formulation challenge.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EUROPE PMC / PUBMED LITERATURE */}
      {activeSubTab === 'literature' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLiterature(litQuery);
            }}
            className="flex gap-2 max-w-xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={litQuery}
                onChange={(e) => setLitQuery(e.target.value)}
                placeholder="Search PubMed / Europe PMC (e.g. AlphaFold 3, CRISPR, TP53)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-10 pr-4 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
            >
              Search
            </button>
          </form>

          {isLitLoading ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-400" />
              <p className="mt-3 text-xs sm:text-sm text-slate-300">Searching peer-reviewed biomedical literature...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-slate-700 transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={art.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-sm sm:text-base text-white hover:text-emerald-400 transition"
                    >
                      {art.title}
                    </a>
                    {art.isOpenAccess && (
                      <span className="shrink-0 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                        Open Access
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400">{art.authorString}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1 border-t border-slate-800/60">
                    <span className="font-semibold text-slate-300">{art.journalTitle} ({art.pubYear})</span>
                    {art.doi && <span>DOI: {art.doi}</span>}
                    {art.pmid && <span>PMID: {art.pmid}</span>}
                    <span className="text-cyan-400">Cited by {art.citationCount.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
