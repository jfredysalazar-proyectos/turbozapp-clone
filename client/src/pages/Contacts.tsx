import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { trpc } from '@/lib/trpc';
import { Plus, Upload, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function Contacts() {
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const { data: contacts, isLoading, refetch } = trpc.contacts.listContacts.useQuery();
  const createMutation = trpc.contacts.createContact.useMutation({
    onSuccess: () => {
      toast.success('Contacto creado exitosamente');
      setNewContactName('');
      setNewContactPhone('');
      setNewContactEmail('');
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al crear contacto');
    },
  });

  const importMutation = trpc.contacts.importContactsFromCSV.useMutation({
    onSuccess: (result) => {
      toast.success(`${result.importedCount} contactos importados`);
      if (result.errors && result.errors.length > 0) {
        toast.error(`${result.errors.length} errores durante la importación`);
      }
      setCsvFile(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || 'Error al importar contactos');
    },
  });

  const handleCreateContact = async () => {
    if (!newContactName.trim() || !newContactPhone.trim()) {
      toast.error('Por favor completa los campos requeridos');
      return;
    }
    createMutation.mutate({
      name: newContactName,
      phoneNumber: newContactPhone,
      email: newContactEmail || undefined,
    });
  };

  const handleImportCSV = async () => {
    if (!csvFile) {
      toast.error('Por favor selecciona un archivo CSV');
      return;
    }

    const text = await csvFile.text();
    importMutation.mutate({ csvData: text });
  };

  const downloadTemplate = () => {
    const template = 'nombre,teléfono,email\nJuan Pérez,+34600000000,juan@example.com\nMaría García,+34600000001,maria@example.com';
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(template)}`);
    element.setAttribute('download', 'plantilla_contactos.csv');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gestión de Contactos</h1>
            <p className="text-muted-foreground mt-2">
              Administra todos tus contactos para campañas de mensajería
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Contacto
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Crear Nuevo Contacto</DialogTitle>
                  <DialogDescription>
                    Ingresa los datos del contacto
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Nombre"
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                  />
                  <Input
                    placeholder="Teléfono (ej: +34600000000)"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                  />
                  <Input
                    placeholder="Email (opcional)"
                    type="email"
                    value={newContactEmail}
                    onChange={(e) => setNewContactEmail(e.target.value)}
                  />
                  <Button
                    onClick={handleCreateContact}
                    disabled={createMutation.isPending}
                    className="w-full"
                  >
                    {createMutation.isPending ? 'Creando...' : 'Crear Contacto'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="lg">
                  <Upload className="mr-2 h-4 w-4" />
                  Importar CSV
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Importar Contactos desde CSV</DialogTitle>
                  <DialogDescription>
                    Carga un archivo CSV con tus contactos
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                      className="w-full"
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={downloadTemplate}
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Descargar Plantilla
                  </Button>
                  <Button
                    onClick={handleImportCSV}
                    disabled={importMutation.isPending || !csvFile}
                    className="w-full"
                  >
                    {importMutation.isPending ? 'Importando...' : 'Importar'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Contacts Table */}
        {isLoading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Cargando contactos...</p>
            </CardContent>
          </Card>
        ) : contacts && contacts.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Total de Contactos: {contacts.length}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre</TableHead>
                      <TableHead>Teléfono</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Etiquetas</TableHead>
                      <TableHead>Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell className="font-medium">{contact.name}</TableCell>
                        <TableCell className="font-mono text-sm">{contact.phoneNumber}</TableCell>
                        <TableCell>{contact.email || '-'}</TableCell>
                        <TableCell>
                          {contact.tags && contact.tags.length > 0 ? (
                            <div className="flex gap-1 flex-wrap">
                              {contact.tags.map((tag, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">
                No tienes contactos registrados
              </p>
              <Button onClick={() => setIsOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Primer Contacto
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
