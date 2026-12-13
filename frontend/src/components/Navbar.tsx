export default function Navbar() {
  return (
    <div className="flex justify-center space-x-96 py-4 hover:shadow-lg transition-all duration-200">
      <div className="space-x-4">
        <a
          className="hover:underline cursor-pointer transition-all duration-200"
          href="/"
        >
          Home
        </a>
        <a className="hover:underline cursor-pointer transition-all duration-200 p-4">
          Features
        </a>
        <a className="hover:underline cursor-pointer transition-all duration-200 p-4">
          Plans
        </a>
      </div>

      <div className="space-x-4">
        <a
          className="hover:underline cursor-pointer transition-all duration-200 p-4"
          href="/login"
        >
          Login
        </a>
        <a
          className="hover:underline cursor-pointer transition-all duration-200 p-4"
          href="/register"
        >
          Register
        </a>
      </div>
    </div>
  );
}
