import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import DashboardLayout from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, Clock, CheckCircle2, Package, TrendingUp, 
  ChevronRight, Phone, Smartphone, AlertTriangle, Plus,
  Eye, Download, Upload, FileJson
} from 'lucide-react';
import { exportData, importData, getLowStockItems, fetchServiceRecords, fetchStockItems } from '@/lib/store';
import { ServiceRecord, STATUS_LABELS, STATUS_COLORS, ServiceStatus } from '@/lib/types';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [importJson, setImportJson] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const { toast } = useToast();

  const { data: records = [], isLoading: recordsLoading } = useQuery<ServiceRecord[]>({
    queryKey: ['service-records'],
    queryFn: fetchServiceRecords,
  });

  const { data: stockItems = [] } = useQuery({
    queryKey: ['stock-items'],
    queryFn: fetchStockItems,
  });

  const lowStockItems = getLowStockItems(stockItems);

  const stats = useMemo(() => {
    const devamEden = records.filter(r => r.status === 'islemde' || r.status === 'beklemede').length;
    const tamamlanan = records.filter(r => r.status === 'teslim-edildi').length;
    const parcaBekliyor = records.filter(r => r.status === 'parca-bekliyor').length;
    const aylikGelir = records
      .filter(r => {
        const date = new Date(r.createdAt);
        const now = new Date();
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      })
      .reduce((sum, r) => sum + r.estimatedPrice, 0);
    
    return { devamEden, tamamlanan, parcaBekliyor, aylikGelir };
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const matchesSearch = searchQuery === '' || 
        record.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.customerPhone.includes(searchQuery) ||
        record.deviceModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (record.imei || '').includes(searchQuery);
      
      const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    }).slice(0, 10);
  }, [records, searchQuery, statusFilter]);

  const handleExport = async () => {
    const json = await exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teknoservis-yedek-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Yedek oluşturuldu', description: 'Verileriniz JSON dosyası olarak indirildi.' });
  };

  const handleImport = async () => {
    const success = await importData(importJson);
    if (success) {
      toast({ title: 'Veriler yüklendi', description: 'Yedek dosyası başarıyla içe aktarıldı.' });
      setImportOpen(false);
      setImportJson('');
      window.location.reload();
    } else {
      toast({ title: 'Hata', description: 'Geçersiz JSON formatı', variant: 'destructive' });
    }
  };

  return (
    <DashboardLayout>
      <div className="p-4 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Servis Takip</h1>
            <p className="text-gray-500 mt-1">Tüm servis kayıtlarınızı yönetin</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Yedekle
            </Button>
            <Dialog open={importOpen} onOpenChange={setImportOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Upload className="w-4 h-4 mr-2" />
                  Geri Yükle
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <FileJson className="w-5 h-5" />
                    Veri Geri Yükle
                  </DialogTitle>
                  <DialogDescription>JSON yedek dosyasının içeriğini aşağıya yapıştırın.</DialogDescription>
                </DialogHeader>
                <Textarea
                  placeholder='{"serviceRecords": [...], "stockItems": [...]}'
                  value={importJson}
                  onChange={(e) => setImportJson(e.target.value)}
                  className="min-h-[200px] font-mono text-sm"
                />
                <Button onClick={handleImport} className="bg-[#1e3a5f] hover:bg-[#2a4a73]">
                  İçe Aktar
                </Button>
              </DialogContent>
            </Dialog>
            <Link href="/yeni-kayit">
              <Button className="bg-[#1e3a5f] hover:bg-[#2a4a73]">
                <Plus className="w-4 h-4 mr-2" />
                Yeni Kayıt
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Devam Eden</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.devamEden}</p>
                </div>
                <Clock className="w-8 h-8 text-blue-500 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Tamamlanan</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.tamamlanan}</p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-500 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Parça Bekliyor</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.parcaBekliyor}</p>
                </div>
                <Package className="w-8 h-8 text-orange-500 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Aylık Gelir</p>
                  <p className="text-2xl font-bold text-gray-900">₺{stats.aylikGelir.toLocaleString('tr-TR')}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Warning */}
        {lowStockItems.length > 0 && (
          <Card className="border-red-200 bg-red-50 mb-6 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                <div>
                  <p className="font-semibold text-red-700">Düşük Stok Uyarısı</p>
                  <p className="text-sm text-red-600 mt-1">{lowStockItems.length} parça kritik seviyede.</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {lowStockItems.map(item => (
                      <Badge key={item.id} variant="outline" className="bg-white border-red-200 text-red-700">
                        {item.name}: {item.quantity}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Müşteri, telefon, model veya IMEI ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white border-gray-200"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48 bg-white border-gray-200">
              <SelectValue placeholder="Durum filtrele" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Durumlar</SelectItem>
              {(Object.keys(STATUS_LABELS) as ServiceStatus[]).map(status => (
                <SelectItem key={status} value={status}>{STATUS_LABELS[status]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Records List */}
        <div className="space-y-3">
          {recordsLoading ? (
            <div className="text-center py-12 text-gray-400">Yükleniyor...</div>
          ) : filteredRecords.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Smartphone className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>Kayıt bulunamadı</p>
            </div>
          ) : (
            filteredRecords.map(record => (
              <Link key={record.id} href={`/kayit/${record.id}`}>
                <Card className="shadow-sm hover:shadow-md transition-all cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-gray-900">{record.customerName}</span>
                          <Badge variant="outline" className={`${STATUS_COLORS[record.status]} text-xs`}>
                            {STATUS_LABELS[record.status]}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {record.customerPhone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Smartphone className="w-3 h-3" /> {record.deviceBrand} {record.deviceModel}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-[#1e3a5f]">₺{record.estimatedPrice.toLocaleString('tr-TR')}</p>
                        <p className="text-xs text-gray-400">
                          {format(new Date(record.createdAt), 'd MMM', { locale: tr })}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>

        {records.length > 10 && (
          <div className="text-center mt-4">
            <p className="text-sm text-gray-400">Toplam {records.length} kayıttan ilk 10 gösteriliyor</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
