package rover;

public record Position(int x, int y) {

    public Position move(Direction direction, int steps) {
        return switch (direction) {
            case NORTH -> new Position(x, y + steps);
            case SOUTH -> new Position(x, y - steps);
            case EAST -> new Position(x + steps, y);
            case WEST -> new Position(x - steps, y);
        };
    }

    public boolean isSafe() {
        return (x + y) % 4 == 0;
    }

}