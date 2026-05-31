import ast
import ipaddress
import socket
from urllib.parse import urlparse


class SafeExpressionEvaluator(ast.NodeVisitor):
    """Evaluate a tiny expression language for Condition nodes."""

    _COMPARE_OPS = {
        ast.Eq: lambda a, b: a == b,
        ast.NotEq: lambda a, b: a != b,
        ast.Gt: lambda a, b: a > b,
        ast.GtE: lambda a, b: a >= b,
        ast.Lt: lambda a, b: a < b,
        ast.LtE: lambda a, b: a <= b,
        ast.In: lambda a, b: a in b,
        ast.NotIn: lambda a, b: a not in b,
    }

    def __init__(self, context: dict):
        self.context = context

    def generic_visit(self, node):
        raise ValueError(f"Unsupported expression element: {type(node).__name__}")

    def visit_Expression(self, node):
        return self.visit(node.body)

    def visit_BoolOp(self, node):
        if isinstance(node.op, ast.And):
            for value in node.values:
                if not self.visit(value):
                    return False
            return True
        if isinstance(node.op, ast.Or):
            for value in node.values:
                if self.visit(value):
                    return True
            return False
        raise ValueError("Unsupported boolean operator")

    def visit_UnaryOp(self, node):
        if isinstance(node.op, ast.Not):
            return not self.visit(node.operand)
        raise ValueError("Unsupported unary operator")

    def visit_Compare(self, node):
        left = self.visit(node.left)
        for op, comparator in zip(node.ops, node.comparators):
            right = self.visit(comparator)
            fn = self._COMPARE_OPS.get(type(op))
            if fn is None:
                raise ValueError("Unsupported comparison operator")
            if not fn(left, right):
                return False
            left = right
        return True

    def visit_Name(self, node):
        if node.id not in self.context:
            raise ValueError(f"Unknown name: {node.id}")
        return self.context[node.id]

    def visit_Constant(self, node):
        return node.value

    def visit_List(self, node):
        return [self.visit(item) for item in node.elts]

    def visit_Tuple(self, node):
        return tuple(self.visit(item) for item in node.elts)

    def visit_Dict(self, node):
        return {self.visit(k): self.visit(v) for k, v in zip(node.keys, node.values)}

    def visit_Subscript(self, node):
        target = self.visit(node.value)
        key = self.visit(node.slice)
        try:
            return target[key]
        except (KeyError, IndexError, TypeError) as exc:
            raise ValueError(f"Invalid lookup: {key!r}") from exc


def evaluate_condition_expression(expr: str, context: dict) -> bool:
    expr = str(expr or "True")
    if len(expr) > 1000:
        raise ValueError("Expression is too long")
    tree = ast.parse(expr, mode="eval")
    return bool(SafeExpressionEvaluator(context).visit(tree))


def _host_ips(host: str, port: int | None) -> set[ipaddress._BaseAddress]:
    try:
        return {ipaddress.ip_address(host)}
    except ValueError:
        pass

    addresses = set()
    for family, _, _, _, sockaddr in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM):
        raw_ip = sockaddr[0]
        if family == socket.AF_INET6 and "%" in raw_ip:
            raw_ip = raw_ip.split("%", 1)[0]
        addresses.add(ipaddress.ip_address(raw_ip))
    return addresses


def validate_public_http_url(url: str) -> str:
    parsed = urlparse(str(url or ""))
    if parsed.scheme not in {"http", "https"}:
        raise ValueError("Only http/https URLs are allowed")
    if not parsed.hostname:
        raise ValueError("URL host is required")

    host = parsed.hostname.rstrip(".").lower()
    if host in {"localhost", "localhost.localdomain"} or host.endswith(".localhost"):
        raise ValueError("Private network URLs are not allowed")

    try:
        addresses = _host_ips(host, parsed.port)
    except OSError as exc:
        raise ValueError(f"Could not resolve URL host: {host}") from exc

    for ip in addresses:
        if not ip.is_global:
            raise ValueError("Private network URLs are not allowed")

    return url
