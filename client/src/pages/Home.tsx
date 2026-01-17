import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import {
  MessageSquare,
  Users,
  Zap,
  BarChart3,
  Settings,
  Smartphone,
  Send,
  MessageCircle,
  FileText,
  Key,
  Loader2,
} from "lucide-react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">TurboZapp</h1>
            </div>
            <Button asChild>
              <a href={getLoginUrl()}>Iniciar Sesión</a>
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              Automatiza tu WhatsApp al Siguiente Nivel
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Gestiona múltiples cuentas, envía campañas masivas, crea chatbots inteligentes y automatiza respuestas con una plataforma potente y fácil de usar.
            </p>
            <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700">
              <a href={getLoginUrl()}>Comenzar Ahora</a>
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-20">
            <Card>
              <CardHeader>
                <Smartphone className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Múltiples Instancias</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Conecta y gestiona varias cuentas de WhatsApp desde un único panel
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Send className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Mensajería Masiva</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Envía campañas a miles de contactos con programación automática
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <MessageCircle className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Chatbots IA</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Crea flujos de conversación inteligentes sin código
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Autorespuesta</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Responde automáticamente basado en palabras clave
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Gestión de Contactos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Importa, organiza y segmenta tu base de datos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <BarChart3 className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Analítica</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Monitorea métricas en tiempo real y reportes detallados
                </p>
              </CardContent>
            </Card>
          </div>

          {/* CTA Section */}
          <div className="bg-blue-600 rounded-lg p-12 text-center text-white">
            <h3 className="text-3xl font-bold mb-4">¿Listo para Automatizar?</h3>
            <p className="text-lg mb-8 opacity-90">
              Únete a miles de empresas que ya usan TurboZapp para optimizar su comunicación
            </p>
            <Button asChild size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
              <a href={getLoginUrl()}>Iniciar Sesión Ahora</a>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">TurboZapp</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Bienvenido, {user?.name || 'Usuario'}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Bienvenido a TurboZapp</h2>
          <p className="text-gray-600">
            Selecciona un módulo para comenzar a automatizar tu WhatsApp
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-12">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Smartphone className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-600">Instancias Activas</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Send className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-600">Mensajes Enviados</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-600">Contactos</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <BarChart3 className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-600">Campañas Activas</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Modules */}
        <div className="mb-12">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Módulos Principales</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Instancias */}
            <Link href="/instances">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Smartphone className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle>Instancias</CardTitle>
                  </div>
                  <CardDescription>
                    Conecta y gestiona tus cuentas de WhatsApp
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Escanea códigos QR, monitorea conexiones y controla múltiples instancias desde aquí.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Instancias →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Campañas */}
            <Link href="/campaigns">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Send className="h-6 w-6 text-green-600" />
                    </div>
                    <CardTitle>Campañas</CardTitle>
                  </div>
                  <CardDescription>
                    Envía mensajes masivos programados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Crea campañas de mensajería, selecciona destinatarios y programa envíos automáticos.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Campañas →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Contactos */}
            <Link href="/files">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-purple-600" />
                    </div>
                    <CardTitle>Contactos</CardTitle>
                  </div>
                  <CardDescription>
                    Gestiona tu base de datos de contactos
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Importa CSV, crea etiquetas, segmenta audiencias y organiza tus contactos.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Contactos →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Chatbots */}
            <Link href="/chatbots">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <MessageCircle className="h-6 w-6 text-indigo-600" />
                    </div>
                    <CardTitle>Chatbots</CardTitle>
                  </div>
                  <CardDescription>
                    Crea flujos de conversación inteligentes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Diseña chatbots con nodos, condiciones y respuestas automáticas personalizadas.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Chatbots →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Autorespuesta */}
            <Link href="/auto-responses">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Zap className="h-6 w-6 text-yellow-600" />
                    </div>
                    <CardTitle>Autorespuesta</CardTitle>
                  </div>
                  <CardDescription>
                    Responde automáticamente por palabras clave
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Configura respuestas automáticas basadas en palabras clave con variables dinámicas.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Autorespuesta →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Plantillas */}
            <Link href="/templates">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
                      <FileText className="h-6 w-6 text-pink-600" />
                    </div>
                    <CardTitle>Plantillas</CardTitle>
                  </div>
                  <CardDescription>
                    Crea plantillas reutilizables
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Diseña plantillas de mensajes con variables dinámicas para reutilizar en campañas.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Plantillas →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Advanced Features */}
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-6">Funcionalidades Avanzadas</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {/* API Management */}
            <Link href="/api-management">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                      <Key className="h-6 w-6 text-cyan-600" />
                    </div>
                    <CardTitle>API REST</CardTitle>
                  </div>
                  <CardDescription>
                    Integra con tus aplicaciones
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Genera claves de API, configura webhooks y accede a la documentación completa.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a API Management →
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Dashboard */}
            <Link href="/dashboard">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-6 w-6 text-red-600" />
                    </div>
                    <CardTitle>Dashboard</CardTitle>
                  </div>
                  <CardDescription>
                    Visualiza tus estadísticas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Monitorea métricas en tiempo real, gráficos de rendimiento y reportes detallados.
                  </p>
                  <Button variant="outline" className="w-full">
                    Ir a Dashboard →
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">¿Necesitas Ayuda?</h3>
          <p className="text-blue-800 mb-4">
            Consulta nuestra documentación completa para aprender cómo usar cada módulo.
          </p>
          <div className="flex gap-4">
            <Button variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-100">
              📚 Documentación
            </Button>
            <Button variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-100">
              💬 Soporte
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
