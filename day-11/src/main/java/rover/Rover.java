package rover;

public final class Rover {

    private final Direction direction;
    private final Position position;

    public Rover() {
        this(new Position(0, 0), Direction.NORTH);
    }

    public Rover(Position position, Direction direction) {
        this.position = position;
        this.direction = direction;
    }


    public Result execute(String commands) {

        Rover executeRover = commands.chars()
                .mapToObj(c -> (char) c)
                .reduce(this, Rover::toCommand, (_, rover) -> rover);

        String lastScan = commands.isEmpty() ? null : executeRover.scan();
        return new Result(executeRover.getPosition(), executeRover.direction.getValue(), lastScan);
    }

    private Rover toCommand(char command) {
        return switch (command){
            case 'L' -> turnLeft();
            case 'R' -> turnRight();
            case 'M' -> moveForward();
            case 'B' -> moveBackward();
            case 'T' -> teleport();
            default -> this;
        };
    }

    public Rover turnLeft() {
        return new Rover(position, direction.turnLeft());
    }

    public Rover turnRight() {
        return new Rover(position, direction.turnRight());
    }

    public Rover moveForward() {
        return new Rover(position.move(direction, 1), direction);
    }

    public Rover moveBackward() {
        return new Rover(position.move(direction, -1), direction);
    }

    public String scan() {
        return position.isSafe() ? "SAFE" : "DANGER";
    }

    public Rover teleport() {
        return new Rover(new Position(0, 0), direction);
    }

    public Position getPosition() {
        return this.position;
    }
}
