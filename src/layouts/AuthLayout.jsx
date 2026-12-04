import { Outlet, Link, useParams } from "react-router-dom";
import AlfaLogo from "@/components/common/AlfaLogo";
import { FiPhoneCall, FiCheckCircle } from "react-icons/fi";
import heroImg from "@/assets/alfa-hero.jpg";

export default function AuthLayout() {
  const { locale = "ar" } = useParams();

  return (
    <div
      className="min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden bg-gray-900 text-gray-100 flex flex-col justify-between"
      dir="rtl"
    >

      <main className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-4 lg:p-4 overflow-y-auto lg:overflow-hidden">
        <div className="w-full max-w-5xl lg:h-full lg:max-h-[calc(100vh-6.2rem)] grid grid-cols-1 lg:grid-cols-12 bg-gray-950 border border-gray-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="lg:col-span-6 p-4 sm:p-6 lg:p-6 flex flex-col justify-center relative bg-gray-900 overflow-y-auto no-scrollbar">
            <Outlet />
          </div>
          <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden flex-col justify-between p-8 border-r border-gray-800 bg-[#141b08]">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
              style={{ backgroundImage: `url(${heroImg})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-[#141b08]/80 to-transparent pointer-events-none" />

            <div className="relative z-10 self-start">
              <span className="inline-flex items-center gap-2 bg-[#88a531]/20 backdrop-blur-md border border-[#88a531]/40 text-[#c2d547] px-3.5 py-1 rounded-full text-xs font-bold">
                <span>✦</span>
                أول سلسلة علاج طبيعي وتأهيل في مصر
              </span>
            </div>

            <div className="relative z-10 mt-auto space-y-3">
              <blockquote className="text-lg font-bold text-white leading-relaxed">
                "رعايتكم مسؤوليتنا.. نساعدك على استعادة حركتك وحياتك الطبيعية بدون ألم."
              </blockquote>

              <div className="space-y-1.5 text-xs text-gray-300">
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-[#88a531] shrink-0" />
                  <span>متابعة إلكترونية لملفك الطبي ومواعيد الجلسات</span>
                </div>
                <div className="flex items-center gap-2">
                  <FiCheckCircle className="text-[#88a531] shrink-0" />
                  <span>تواصل مباشر مع استشاريي المركز</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <footer className="shrink-0 px-6 py-2 text-center text-[11px] text-gray-500 border-t border-gray-800 bg-gray-950">
        &copy; {new Date().getFullYear()} ألفا كير (Alfa Care) - جميع الحقوق محفوظة.
      </footer>
    </div>
  );
}
