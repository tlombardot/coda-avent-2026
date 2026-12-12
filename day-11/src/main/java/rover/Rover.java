package rover;

public final class Rover {

    private Direction direction;
    private Position position;

    public Rover() {
        this(new Position(0, 0), Direction.NORTH);
    }

    public Rover(Position position, Direction direction) {
        this.position = position;
        this.direction = direction;
    }


    public Result execute(String commands) {

        commands.chars()
                .mapToObj(c -> (char) c)
                .forEach(this::toCommand);

        String lastScan = commands.isEmpty() ? null : scan();
        return new Result(getPosition(), direction.getValue(), lastScan);
    }

    private void toCommand(char command) {
        switch (command){
            case 'L' -> turnLeft();
            case 'R' -> turnRight();
            case 'M' -> moveForward();
            case 'B' -> moveBackward();
            case 'T' -> teleport();
            default -> { /* Ignore unknown commands */ }
        }
    }

    public void turnLeft() {
        direction = direction.turnLeft();
    }

    public void turnRight() {
        direction = direction.turnRight();
    }

    public void moveForward() {
        this.position = position.move(direction, 1);
    }

    public void moveBackward() {
        this.position = position.move(direction, -1);
    }

    public String scan() {
        return position.isSafe() ? "SAFE" : "DANGER";
    }

    public void teleport() {
        this.position = new Position(0, 0);
    }

    public Position getPosition() {
        return this.position;
    }
}
