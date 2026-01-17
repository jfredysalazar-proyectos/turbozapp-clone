import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { trpc } from '@/lib/trpc';
import { Plus, Edit2, Trash2, Eye, Copy, Tag } from 'lucide-react';
import { toast } from 'sonner';

export default function Templates() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<'text' | 'media' | 'interactive'>('text');
  const [templateName, setTemplateName] = useState('');
  const [templateContent, setTemplateContent] = useState('');
  const [templateCategory, setTemplateCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState('');

  const { data: templates } = trpc.templates.listTemplates.useQuery({
    search: searchTerm,
  });

  const { data: defaultTemplate } = trpc.templates.getDefaultTemplate.useQuery({
    type: selectedType,
  });

  const createTemplateMutation = trpc.templates.createTemplate.useMutation({
    onSuccess: () => {
      toast.success('Plantilla creada exitosamente');
      setTemplateName('');
      setTemplateContent('');
      setTemplateCategory('');
      setIsOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear plantilla');
    },
  });

  const previewMutation = trpc.templates.previewTemplate.useMutation({
    onSuccess: (data) => {
      setPreviewContent(data.preview.previewContent);
      setPreviewOpen(true);
    },
    onError: (error) => {
      toast.error(error.message || 'Error al generar vista previa');
    },
  });

  const extractVariablesMutation = trpc.templates.extractVariablesFromContent.useMutation({
    onSuccess: (data) => {
      toast.success(`Se encontraron ${data.count} variables`);
    },
  });

  const handleCreateTemplate = () => {
    if (!templateName.trim() || !templateContent.trim()) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    createTemplateMutation.mutate({
      name: templateName,
      content: templateContent,
      type: selectedType,
      category: templateCategory,
    });
  };

  const handlePreview = () => {
    previewMutation.mutate({
      content: templateContent,
    });
  };

  const handleExtractVariables = () => {
    extractVariablesMutation.mutate({
      content: templateContent,
    });
  };

  const handleLoadDefault = () => {
    if (defaultTemplate?.template) {
      setTemplateName(defaultTemplate.template.name || '');
      setTemplateContent(defaultTemplate.template.content || '');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Plantillas de Mensajes</h1>
            <p className="text-muted-foreground mt-2">
              Crea y gestiona plantillas reutilizables para tus campañas
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nueva Plantilla
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Crear Nueva Plantilla</DialogTitle>
                <DialogDescription>
                  Define una plantilla reutilizable con variables dinámicas
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Tipo de Plantilla */}
                <div>
                  <Label htmlFor="type">Tipo de Plantilla</Label>
                  <Select value={selectedType} onValueChange={(v: any) => setSelectedType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Texto</SelectItem>
                      <SelectItem value="media">Multimedia</SelectItem>
                      <SelectItem value="interactive">Interactiva</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Nombre */}
                <div>
                  <Label htmlFor="name">Nombre de la Plantilla</Label>
                  <Input
                    id="name"
                    placeholder="ej: Bienvenida a Clientes"
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                  />
                </div>

                {/* Categoría */}
                <div>
                  <Label htmlFor="category">Categoría (Opcional)</Label>
                  <Input
                    id="category"
                    placeholder="ej: Bienvenida, Promoción, Confirmación"
                    value={templateCategory}
                    onChange={(e) => setTemplateCategory(e.target.value)}
                  />
                </div>

                {/* Contenido */}
                <div>
                  <Label htmlFor="content">Contenido de la Plantilla</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Usa {'{{variable}}'} para variables dinámicas. Ej: {'{{nombre}}'}, {'{{empresa}}'}
                  </p>
                  <textarea
                    id="content"
                    placeholder="Hola {{nombre}}, bienvenido a tu empresa!"
                    value={templateContent}
                    onChange={(e) => setTemplateContent(e.target.value)}
                    rows={6}
                    className="w-full p-3 border border-gray-300 rounded-lg font-mono text-sm"
                  />
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    onClick={handleExtractVariables}
                    disabled={!templateContent.trim()}
                  >
                    Extraer Variables
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handlePreview}
                    disabled={!templateContent.trim()}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Vista Previa
                  </Button>
                  <Button
                    onClick={handleCreateTemplate}
                    disabled={createTemplateMutation.isPending}
                  >
                    {createTemplateMutation.isPending ? 'Creando...' : 'Crear Plantilla'}
                  </Button>
                </div>

                {/* Plantilla por Defecto */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLoadDefault}
                    className="w-full justify-start"
                  >
                    Cargar Plantilla por Defecto
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Búsqueda */}
        <div>
          <Input
            placeholder="Buscar plantillas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>

        {/* Plantillas */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates?.templates?.map((template: any) => (
            <Card key={template.id}>
              <CardHeader>
                <CardTitle className="text-lg">{template.name}</CardTitle>
                {template.category && (
                  <CardDescription className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {template.category}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-gray-50 p-3 rounded text-sm max-h-20 overflow-hidden">
                  {template.content}
                </div>

                <div className="text-xs text-muted-foreground">
                  Variables: {template.variables?.length || 0}
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit2 className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Vista Previa Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Vista Previa de Plantilla</DialogTitle>
            </DialogHeader>
            <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap">
              {previewContent}
            </div>
          </DialogContent>
        </Dialog>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">💡 Consejos para Plantillas</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-blue-800 space-y-2">
            <p>
              <strong>Variables:</strong> Usa {'{{nombre}}'} para crear variables dinámicas
            </p>
            <p>
              <strong>Categorización:</strong> Organiza tus plantillas por categoría para encontrarlas fácilmente
            </p>
            <p>
              <strong>Reutilización:</strong> Las plantillas pueden usarse en campañas, autorespuestas y chatbots
            </p>
            <p>
              <strong>Límite:</strong> Máximo 4096 caracteres por plantilla
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
