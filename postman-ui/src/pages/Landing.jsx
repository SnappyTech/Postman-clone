import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-y-auto">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-5 border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <img src="/postmanicon.png" alt="logo" className="w-8 h-8" />
          <span className="text-lg font-semibold text-gray-900">Postman Clone</span>
        </div>

        <div className="hidden md:flex items-center gap-6 text-gray-700 font-medium">
          <a href="#" className="hover:text-orange-500">Product</a>
          <a href="#" className="hover:text-orange-500">Solutions</a>
          <a href="#" className="hover:text-orange-500">Pricing</a>
          <a href="#" className="hover:text-orange-500">Enterprise</a>
          <a href="#" className="hover:text-orange-500">Why Postman</a>
          <a href="#" className="hover:text-orange-500">Resources</a>
        </div>

        <div className="flex gap-3">
          <button className="border border-gray-300 rounded-md px-4 py-2 font-medium text-gray-700 hover:bg-gray-100">
            Contact Sales
          </button>
          <button
            className="border border-gray-300 rounded-md px-4 py-2 font-medium text-gray-700 hover:bg-gray-100"
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>
          <button
            className="bg-orange-500 hover:bg-orange-600 text-white rounded-md px-4 py-2 font-semibold"
            onClick={() => navigate("/register")}
          >
            Sign Up for Free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex flex-col-reverse md:flex-row items-center justify-center px-8 md:px-16 lg:px-24 py-16">
        {/* Left Content */}
        <div className="flex-1 text-center md:text-left mt-10 md:mt-0">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            AI needs context. APIs deliver it.
          </h1>
          <p className="text-lg text-gray-700 mb-8 leading-relaxed">
            PostManClone is the platform where teams build APIs together.
            With built-in support for modern API workflows, PostManClone helps
            you design, test, and manage APIs that power both human workflows
            and intelligent agents.
          </p>

          <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4">
            <button
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-md"
              onClick={() => navigate("/register")}
            >
              Sign Up for Free
            </button>
            <button className="border border-gray-300 hover:bg-gray-100 font-semibold px-6 py-2.5 rounded-md">
              Watch a Demo
            </button>
          </div>

          <div className="mt-10 text-gray-800">
            <p className="font-medium mb-3">Download the desktop app for</p>
            <div className="flex gap-3 justify-center md:justify-start">
              <img src="/windows.png" alt="Windows" className="w-11 h-11" />
              <img src="/apple.png" alt="Mac" className="w-11 h-10" />
              <img src="/linux.png" alt="Linux" className="w-11 h-10" />
            </div>
          </div>
        </div>

        {/* Right Image */}
        <div className="flex-1 flex justify-center">
          <img
            src="/api.png"
            alt="API Illustration"
            className="w-72 md:w-96 lg:w-[450px]"
          />
        </div>
      </section>

      {/* Gradient Banner */}
      <section className="mx-auto w-full px-6 md:px-12 lg:px-20 py-14">
        <div className="rounded-2xl bg-gradient-to-b from-[#1a0f0a] to-[#2d140b] text-white p-10 flex flex-col md:flex-row items-center gap-8">
          <img
            src="/aibox.png"
            alt="AI Box"
            className="w-32 md:w-48 rounded-lg"
          />
          <div className="flex-1">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              AI-ready APIs in 90 days
            </h2>
            <p className="text-base md:text-lg text-gray-200 mb-6">
              Most APIs aren’t built for AI. Inconsistent specs, hidden changes,
              and unreliable responses slow agents down. Get the playbook for
              AI-ready deployment in 90 days, with APIs that are structured,
              tested, and trusted by both humans and agents.
            </p>
            <button className="bg-gradient-to-r from-orange-500 to-yellow-400 hover:from-orange-600 hover:to-yellow-500 text-black font-semibold px-6 py-2 rounded-md">
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Team Collaboration Section */}
      <section className="py-16 px-6 md:px-12 lg:px-20 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 text-gray-900">
          Speed up API development through team collaboration
        </h2>
        <p className="max-w-3xl mx-auto text-gray-700 text-lg leading-relaxed">
          Prototype, document, test, and demo all your APIs in one place. Get
          early feedback by having conversations in the context of any API,
          whether internal, public, or partner, without jumping between tools.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} PostManClone. All rights reserved.
      </footer>
    </div>
  );
}
