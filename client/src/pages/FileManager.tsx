import { useState, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { trpc } from '@/lib/trpc';
import { Upload, Download, Trash2, FileText, Image, Video, Music, Plus } from 'lucide-react';
import { toast } from 'sonner';

export default function FileManager() {
  const [isOpen, setIsOpen] = useState(false);
  const [csvContent, setCsvContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: csvTemplate } = trpc.files.getContactsCSVTemplate.useQuery();
  const processCSVMutation = trpc.files.processContactsCSV.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.validContacts} contactos válidos procesados`);
      setCsvContent('');
      setIsOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Error al procesar CSV');
    },
  });

  const handleDownloadTemplate = () => {
    if (!csvTemplate) return;

    const element = document.createElement('a');
    const file = new Blob([csvTemplate.template], { type: 'text/csv' });
    element.href = URL.createObjectURL(file);
    element.download = 'contactos_template.csv';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Plantilla descargada');
  };

  const handleProcessCSV = () => {
    if (!csvContent.trim()) {
      toast.error('Por favor pega el contenido del CSV');
      return;
    }

    processCSVMutation.mutate({ csvContent });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvContent(content);
    };
    reader.readAsText(file);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestor de Archivos</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona archivos multimedia y contactos para tus campañas
            </p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="contacts" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="contacts">Importar Contactos</TabsTrigger>
            <TabsTrigger value="media">Galería de Archivos</TabsTrigger>
          </TabsList>

          {/* Contactos Tab */}
          <TabsContent value="contacts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Importar Contactos desde CSV</CardTitle>
                <CardDescription>
                  Carga un archivo CSV con tus contactos para usarlos en campañas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Download Template */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900 mb-2">Paso 1: Descargar Plantilla</h3>
                  <p className="text-sm text-blue-800 mb-3">
                    Descarga la plantilla CSV para asegurar el formato correcto
                  </p>
                  <Button onClick={handleDownloadTemplate} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Descargar Plantilla
                  </Button>
                </div>

                {/* Upload or Paste CSV */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">Paso 2: Cargar o Pegar CSV</h3>
                  <p className="text-sm text-green-800 mb-3">
                    Puedes cargar un archivo o pegar el contenido directamente
                  </p>

                  <div className="space-y-3">
                    {/* File Upload */}
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        variant="outline"
                        className="w-full"
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        Seleccionar Archivo CSV
                      </Button>
                    </div>

                    {/* Or Divider */}
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-green-50 text-gray-500">O</span>
                      </div>
                    </div>

                    {/* Paste CSV */}
                    <div>
                      <label className="text-sm font-medium">Pegar CSV</label>
                      <textarea
                        placeholder="phone,name,email,tags&#10;+34600000000,John Doe,john@example.com,vip;customer"
                        value={csvContent}
                        onChange={(e) => setCsvContent(e.target.value)}
                        rows={6}
                        className="w-full mt-2 p-3 border border-gray-300 rounded-lg font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Process Button */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900 mb-2">Paso 3: Procesar Contactos</h3>
                  <Button
                    onClick={handleProcessCSV}
                    disabled={processCSVMutation.isPending || !csvContent.trim()}
                    className="w-full"
                  >
                    {processCSVMutation.isPending ? 'Procesando...' : 'Procesar CSV'}
                  </Button>
                </div>

                {/* Info */}
                <Card className="bg-gray-50">
                  <CardContent className="pt-6">
                    <h4 className="font-semibold mb-2">Formato del CSV</h4>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• <strong>phone</strong> (requerido): Número de teléfono</li>
                      <li>• <strong>name</strong>: Nombre del contacto</li>
                      <li>• <strong>email</strong>: Correo electrónico</li>
                      <li>• <strong>tags</strong>: Etiquetas separadas por punto y coma (;)</li>
                      <li>• Campos personalizados: Se guardarán automáticamente</li>
                    </ul>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Galería de Archivos</CardTitle>
                <CardDescription>
                  Gestiona imágenes, videos y documentos para usar en campañas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {/* Upload Card */}
                  <Card className="border-2 border-dashed cursor-pointer hover:bg-gray-50">
                    <CardContent className="pt-6 flex flex-col items-center justify-center h-48">
                      <Plus className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm font-medium">Subir Archivo</p>
                      <p className="text-xs text-muted-foreground">Próximamente</p>
                    </CardContent>
                  </Card>

                  {/* Placeholder Cards */}
                  {[
                    { icon: Image, label: 'Imágenes', count: 0 },
                    { icon: Video, label: 'Videos', count: 0 },
                    { icon: Music, label: 'Audio', count: 0 },
                    { icon: FileText, label: 'Documentos', count: 0 },
                  ].map((category) => (
                    <Card key={category.label}>
                      <CardContent className="pt-6 flex flex-col items-center justify-center h-48">
                        <category.icon className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm font-medium">{category.label}</p>
                        <p className="text-xs text-muted-foreground">{category.count} archivos</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">💡 Consejos para Importar Contactos</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>Validación:</strong> Los números de teléfono se validan automáticamente y se normalizan al formato internacional
            </p>
            <p>
              <strong>Etiquetas:</strong> Usa etiquetas para segmentar tus contactos (ej: vip, cliente, prospecto)
            </p>
            <p>
              <strong>Campos Personalizados:</strong> Puedes agregar cualquier columna extra que necesites
            </p>
            <p>
              <strong>Límite:</strong> Máximo 50MB por archivo CSV
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
