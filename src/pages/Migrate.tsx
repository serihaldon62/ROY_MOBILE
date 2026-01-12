import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  ArrowRight, 
  Store, 
  FileSpreadsheet, 
  Globe, 
  Loader2,
  Upload,
  CheckCircle2,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type MigrationSource = 'holvi' | 'custom' | 'excel';

interface MigrationOption {
  id: MigrationSource;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const Migrate = () => {
  const { store, loading, onboardingPercentage } = useStoreData();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<'select' | 'details' | 'processing' | 'complete'>('select');
  const [selectedSource, setSelectedSource] = useState<MigrationSource | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importedCount, setImportedCount] = useState(0);

  const migrationOptions: MigrationOption[] = [
    {
      id: 'holvi',
      title: t('migrateHolvi'),
      description: t('migrateHolviDesc'),
      icon: <Store className="w-8 h-8" />,
    },
    {
      id: 'custom',
      title: t('migrateCustomStore'),
      description: t('migrateCustomStoreDesc'),
      icon: <Globe className="w-8 h-8" />,
    },
    {
      id: 'excel',
      title: t('migrateExcel'),
      description: t('migrateExcelDesc'),
      icon: <FileSpreadsheet className="w-8 h-8" />,
    },
  ];

  const handleSourceSelect = (source: MigrationSource) => {
    setSelectedSource(source);
    setStep('details');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setExcelFile(file);
    }
  };

  const handleImport = async () => {
    if (!selectedSource) return;
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: "Please sign in to continue",
      });
      return;
    }

    setIsProcessing(true);
    setStep('processing');

    try {
      if (selectedSource === 'excel') {
        // Upload file and create request for admin
        if (!excelFile) {
          throw new Error("Please select an Excel file");
        }

        const fileExt = excelFile.name.split('.').pop();
        const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('migration-files')
          .upload(filePath, excelFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('migration-files')
          .getPublicUrl(filePath);

        // Create migration request for admin
        const { error: requestError } = await supabase
          .from('migration_requests')
          .insert({
            user_id: user.id,
            store_id: store?.id || null,
            request_type: 'excel',
            file_url: urlData.publicUrl,
            file_name: excelFile.name,
            status: 'pending',
            payment_status: 'unpaid',
            payment_amount: 100,
          });

        if (requestError) throw requestError;

        setStep('complete');
        toast({
          title: t('migrateExcelReceived'),
          description: t('migrateExcelReceivedDesc'),
        });
      } else {
        // For Holvi/custom store, call the scrape function
        if (!sourceUrl.trim()) {
          throw new Error("Please enter a valid URL");
        }

        const { data, error } = await supabase.functions.invoke('scrape-store-products', {
          body: { 
            url: sourceUrl,
            source_type: selectedSource,
            store_id: store?.id 
          },
        });

        if (error) throw error;

        // Create migration request record
        await supabase
          .from('migration_requests')
          .insert({
            user_id: user.id,
            store_id: store?.id || null,
            request_type: selectedSource,
            source_url: sourceUrl,
            status: 'completed',
          });

        setImportedCount(data?.products_imported || 0);
        setStep('complete');
        toast({
          title: t('migrateSuccess'),
          description: `${data?.products_imported || 0} ${t('productsImported')}`,
        });
      }
    } catch (error: any) {
      console.error('Migration error:', error);
      toast({
        variant: "destructive",
        title: t('error'),
        description: error.message || t('migrateFailed'),
      });
      setStep('details');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 'select':
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-foreground mb-2">{t('migrateTitle')}</h1>
              <p className="text-muted-foreground">{t('migrateSubtitle')}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {migrationOptions.map((option) => (
                <Card 
                  key={option.id}
                  className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 ${
                    selectedSource === option.id ? 'border-primary ring-2 ring-primary/20' : ''
                  }`}
                  onClick={() => handleSourceSelect(option.id)}
                >
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary">
                      {option.icon}
                    </div>
                    <h3 className="font-semibold text-foreground mb-2">{option.title}</h3>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'details':
        return (
          <div className="max-w-lg mx-auto space-y-6">
            <Button variant="ghost" onClick={() => setStep('select')} className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('back')}
            </Button>

            {selectedSource === 'excel' ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <FileSpreadsheet className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">{t('migrateExcelUpload')}</h2>
                  <p className="text-muted-foreground">{t('migrateExcelUploadDesc')}</p>
                </div>

                <div className="space-y-4">
                  <Label htmlFor="excel-file">{t('selectFile')}</Label>
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                    <input
                      id="excel-file"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    {excelFile ? (
                      <div className="space-y-2">
                        <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto" />
                        <p className="font-medium text-foreground">{excelFile.name}</p>
                        <Button variant="ghost" size="sm" onClick={() => setExcelFile(null)}>
                          {t('removeFile')}
                        </Button>
                      </div>
                    ) : (
                      <label htmlFor="excel-file" className="cursor-pointer">
                        <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">{t('dragDropOrClick')}</p>
                        <p className="text-xs text-muted-foreground mt-1">Excel (.xlsx, .xls) or CSV</p>
                      </label>
                    )}
                  </div>
                </div>

                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground mb-2">{t('migrateExcelFeeTitle')}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{t('migrateExcelFeeDesc')}</p>
                    <p className="text-2xl font-bold text-primary">€100 <span className="text-sm font-normal text-muted-foreground">{t('oneTimeSetupFee')}</span></p>
                  </CardContent>
                </Card>

                <Button 
                  className="w-full" 
                  variant="hero" 
                  onClick={handleImport}
                  disabled={!excelFile || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('uploading')}
                    </>
                  ) : (
                    <>
                      {t('submitRequest')}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    {selectedSource === 'holvi' ? <Store className="w-8 h-8 text-primary" /> : <Globe className="w-8 h-8 text-primary" />}
                  </div>
                  <h2 className="text-xl font-bold text-foreground mb-2">
                    {selectedSource === 'holvi' ? t('migrateHolviImport') : t('migrateCustomImport')}
                  </h2>
                  <p className="text-muted-foreground">{t('migrateUrlDesc')}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="source-url">{t('storeUrl')}</Label>
                  <Input
                    id="source-url"
                    placeholder={selectedSource === 'holvi' ? 'https://holvi.com/shop/yourstore' : 'https://yourstore.com'}
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                  />
                </div>

                <Button 
                  className="w-full" 
                  variant="hero" 
                  onClick={handleImport}
                  disabled={!sourceUrl.trim() || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('importing')}
                    </>
                  ) : (
                    <>
                      {t('importProducts')}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        );

      case 'processing':
        return (
          <div className="max-w-md mx-auto text-center py-12">
            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto mb-6" />
            <h2 className="text-xl font-bold text-foreground mb-2">
              {selectedSource === 'excel' ? t('uploadingFile') : t('importingProducts')}
            </h2>
            <p className="text-muted-foreground">{t('pleaseWait')}</p>
          </div>
        );

      case 'complete':
        return (
          <div className="max-w-md mx-auto text-center py-12">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            {selectedSource === 'excel' ? (
              <>
                <h2 className="text-2xl font-bold text-foreground mb-2">{t('migrateExcelReceived')}</h2>
                <p className="text-muted-foreground mb-6">{t('migrateExcelReceivedDesc')}</p>
                <Card className="bg-accent/10 border-accent/20 mb-6">
                  <CardContent className="p-4 text-left">
                    <p className="text-sm text-muted-foreground">{t('migrateExcelNextSteps')}</p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                      <li>{t('migrateExcelStep1')}</li>
                      <li>{t('migrateExcelStep2')}</li>
                      <li>{t('migrateExcelStep3')}</li>
                    </ul>
                  </CardContent>
                </Card>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-foreground mb-2">{t('migrateSuccess')}</h2>
                <p className="text-muted-foreground mb-2">
                  {importedCount} {t('productsImported')}
                </p>
                <p className="text-sm text-muted-foreground mb-6">{t('migrateSuccessDesc')}</p>
              </>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="outline" onClick={() => navigate('/products')}>
                {t('viewProducts')}
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="hero" onClick={() => navigate('/dashboard')}>
                {t('goToDashboard')}
              </Button>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">{t('migrate')}</h1>
              <p className="text-sm text-muted-foreground">{t('migrateSubtitle')}</p>
            </div>
            <LanguageSelector variant="outline" showLabel />
          </div>
        </header>

        <div className="p-4 md:p-8">
          {renderStepContent()}
        </div>
      </main>
    </div>
  );
};

export default Migrate;
