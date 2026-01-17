import { useAuth } from '@/_core/hooks/useAuth';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { Plus, MessageSquare, Zap, Users, FileText } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: instances, isLoading } = trpc.whatsapp.listInstances.useQuery();

  const stats = [
    {
      title: 'Instancias Activas',
      value: instances?.filter(i => i.status === 'connected').length || 0,
      icon: <Zap className="h-6 w-6 text-green-500" />,
    },
    {
      title: 'Contactos',
      value: '0',
      icon: <Users className="h-6 w-6 text-blue-500" />,
    },
    {
      title: 'Campañas',
      value: '0',
      icon: <MessageSquare className="h-6 w-6 text-purple-500" />,
    },
    {
      title: 'Plantillas',
      value: '0',
      icon: <FileText className="h-6 w-6 text-orange-500" />,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Bienvenido, {user?.name}</h1>
            <p className="text-muted-foreground mt-2">
              Gestiona tus instancias de WhatsApp y campañas de mensajería
            </p>
          </div>
          <Button onClick={() => setLocation('/instances')} size="lg">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Instancia
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                {stat.icon}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Instancias */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Mis Instancias</h2>
            <Button variant="outline" onClick={() => setLocation('/instances')}>
              Ver todas
            </Button>
          </div>

          {isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">Cargando instancias...</p>
              </CardContent>
            </Card>
          ) : instances && instances.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {instances.slice(0, 3).map((instance) => (
                <Card key={instance.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{instance.instanceName}</CardTitle>
                    <CardDescription>
                      {instance.status === 'connected'
                        ? `Conectado - ${instance.phoneNumber}`
                        : `Estado: ${instance.status}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/instances/${instance.id}`)}
                      >
                        Ver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/campaigns?instanceId=${instance.id}`)}
                      >
                        Campaña
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <p className="text-muted-foreground mb-4">
                  No tienes instancias configuradas. Crea una nueva para comenzar.
                </p>
                <Button onClick={() => setLocation('/instances')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primera Instancia
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">Acciones Rápidas</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="cursor-pointer hover:bg-accent" onClick={() => setLocation('/contacts')}>
              <CardHeader>
                <CardTitle className="text-base">Gestionar Contactos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Importa y organiza tus contactos
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent" onClick={() => setLocation('/campaigns')}>
              <CardHeader>
                <CardTitle className="text-base">Crear Campaña</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Envía mensajes masivos
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent" onClick={() => setLocation('/templates')}>
              <CardHeader>
                <CardTitle className="text-base">Plantillas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Crea plantillas reutilizables
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:bg-accent" onClick={() => setLocation('/settings')}>
              <CardHeader>
                <CardTitle className="text-base">Configuración</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Ajusta tus preferencias
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
