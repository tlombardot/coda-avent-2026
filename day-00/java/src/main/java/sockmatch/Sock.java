package sockmatch;

public record Sock(int size, String color, String material, String pattern, int warmth) {

    public boolean hasSamePattern(Sock sock2) {
        return this.pattern().equals(sock2.pattern());
    }

    public boolean hasSameColor(Sock sock2) {
        return this.color().equals(sock2.color());
    }

    public boolean hasSameMaterial(Sock sock2) {
        return this.material().equals(sock2.material());
    }

    public boolean hasSameSize(Sock sock2) {
        return this.size() == sock2.size();
    }

    public boolean hasSameWarmth(Sock sock2) {
        return this.warmth() == sock2.warmth();
    }

    public boolean seemsIdentical(Sock sock2) {
        return this.hasSamePattern(sock2) && this.hasSameColor(sock2) && this.hasSameMaterial(sock2) && this.hasSameSize(sock2) && this.hasSameWarmth(sock2);
    }
}
