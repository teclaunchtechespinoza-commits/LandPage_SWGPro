import React from 'react';
import { 
  Shield, 
  Zap, 
  FileCheck, 
  Clock, 
  Database, 
  Lock,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Car,
  Cpu,
  Globe
} from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';

const LandingPage = ({ onAccessSystem }) => {
  const features = [
    {
      icon: Shield,
      title: "Segurança Avançada",
      description: "Criptografia AES-256 e validação hash para proteção total das licenças",
      color: "blue"
    },
    {
      icon: Zap,
      title: "Geração Instantânea",
      description: "Crie licenças em segundos com validação automática em tempo real",
      color: "cyan"
    },
    {
      icon: FileCheck,
      title: "Certificados PDF",
      description: "Gere certificados profissionais com QR Code e evidências anexadas",
      color: "purple"
    },
    {
      icon: Clock,
      title: "Histórico Completo",
      description: "Rastreie todas as licenças geradas com auditoria detalhada",
      color: "green"
    },
    {
      icon: Database,
      title: "Armazenamento Local",
      description: "Funciona offline com sincronização automática quando conectado",
      color: "amber"
    },
    {
      icon: Lock,
      title: "Anti-Duplicação",
      description: "Sistema inteligente que detecta e previne licenças duplicadas",
      color: "red"
    }
  ];

  const benefits = [
    "Reduza erros de digitação em até 95%",
    "Emita certificados em menos de 2 minutos",
    "Mantenha histórico completo de todas as ativações",
    "Trabalhe offline em qualquer lugar",
    "Integração com equipamentos FCA/SGW",
    "Suporte técnico especializado"
  ];

  const getIconColor = (color) => {
    const colors = {
      blue: "text-blue-400",
      cyan: "text-cyan-400",
      purple: "text-purple-400",
      green: "text-emerald-400",
      amber: "text-amber-400",
      red: "text-red-400"
    };
    return colors[color] || colors.blue;
  };

  const getBgColor = (color) => {
    const colors = {
      blue: "bg-blue-500/10",
      cyan: "bg-cyan-500/10",
      purple: "bg-purple-500/10",
      green: "bg-emerald-500/10",
      amber: "bg-amber-500/10",
      red: "bg-red-500/10"
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-midnight-900">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute inset-0 grid-bg opacity-30" />
        
        {/* Floating Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        
        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 mb-8 animate-fadeInUp">
            <Cpu className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">Sistema de Licenciamento Aberama Brasil</span>
          </div>
          
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter mb-6 animate-fadeInUp delay-100">
            SGW <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">PRO</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 animate-fadeInUp delay-200">
            Plataforma completa para geração e gerenciamento de licenças SGW. 
            Segurança, rapidez e confiabilidade para profissionais automotivos.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp delay-300">
            <button
              data-testid="access-system-btn"
              onClick={onAccessSystem}
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold rounded-xl shadow-glow-blue hover:shadow-glow-blue-lg transition-all duration-300 hover:-translate-y-1"
            >
              Acessar Sistema
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              data-testid="learn-more-btn"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/5 text-white font-medium rounded-xl border border-white/10 hover:bg-white/10 transition-all duration-300"
            >
              Saiba Mais
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 animate-fadeInUp delay-400">
            {[
              { value: "10k+", label: "Licenças Geradas" },
              { value: "500+", label: "Oficinas Parceiras" },
              { value: "99.9%", label: "Uptime" },
              { value: "24/7", label: "Suporte" }
            ].map((stat, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl">
                <div className="text-3xl md:text-4xl font-heading font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-1">
            <div className="w-1.5 h-3 bg-white/40 rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-4 block">Recursos</span>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-4">
              Tecnologia de Ponta
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Ferramentas poderosas para profissionais que exigem o melhor em diagnóstico automotivo
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <GlassCard 
                key={i} 
                className="p-6 group"
                data-testid={`feature-card-${i}`}
              >
                <div className={`w-12 h-12 rounded-xl ${getBgColor(feature.color)} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 ${getIconColor(feature.color)}`} />
                </div>
                <h3 className="font-heading text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-6 relative bg-gradient-to-b from-transparent via-blue-950/10 to-transparent">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-4 block">Benefícios</span>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-6">
                Por que escolher o SGW Pro?
              </h2>
              <p className="text-slate-400 mb-8">
                Nossa plataforma foi desenvolvida especialmente para atender às necessidades 
                dos profissionais de diagnóstico automotivo, oferecendo uma solução completa 
                e confiável para gestão de licenças.
              </p>
              
              <ul className="space-y-4">
                {benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>

              <button
                data-testid="start-now-btn"
                onClick={onAccessSystem}
                className="mt-10 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold rounded-xl hover:shadow-glow-blue transition-all duration-300"
              >
                Começar Agora
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <GlassCard className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Car className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-white">Compatibilidade Total</h3>
                    <p className="text-slate-400 text-sm">Suporte para todos equipamentos SGW</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {["Linha FCA (Fiat, Jeep, RAM)", "Equipamentos Witech", "Scanners universais", "Atualizações automáticas"].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                      <div className="w-2 h-2 rounded-full bg-blue-400" />
                      <span className="text-slate-300 text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <GlassCard className="p-12 text-center relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-blue-600/20" />
            
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500/20 border border-blue-500/30 mb-6">
                <Globe className="w-8 h-8 text-blue-400" />
              </div>
              
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
                Pronto para começar?
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Acesse agora o sistema de licenciamento SGW Pro e simplifique 
                seu processo de ativação de licenças.
              </p>

              <button
                data-testid="cta-access-btn"
                onClick={onAccessSystem}
                className="group inline-flex items-center justify-center gap-3 px-10 py-5 bg-white text-midnight-900 font-bold rounded-xl hover:bg-blue-50 transition-all duration-300 hover:-translate-y-1 shadow-lg"
              >
                <span>Acessar Sistema de Licenciamento</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-heading font-bold text-white">SGW Pro</div>
              <div className="text-xs text-slate-500">Aberama Brasil</div>
            </div>
          </div>

          <div className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} Aberama Brasil. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
