import Card from "../../common/Card";

export default function AuthCard({ title, description, children, footer }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-8">
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-fg">{title}</h1>
        {description && (
          <p className="mt-1 mb-6 text-sm text-muted">{description}</p>
        )}
        {children}
        {footer && (
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        )}
      </Card>
    </div>
  );
}
