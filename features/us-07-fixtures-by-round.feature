@rounds @us-07
Feature: US-07 View fixtures by round
  As a spectator, I want to see the fixture list grouped by round
  so that I know who plays when.

  Background:
    Given a spectator tournament with the teams "Alpha, Bravo, Charlie, Delta"
    And its fixtures have been generated

  Scenario: Matches are grouped and labelled by round number
    When a spectator views the fixtures without logging in
    Then the spectator sees rounds 1, 2 and 3
    And every round shows 2 matches with both team names and the status "scheduled"

  Scenario: A round shows its progress once a result is in
    Given the first match of round 1 ended 2 - 1
    When a spectator views the fixtures without logging in
    Then round 1 is shown as "in-progress" with "1 of 2 played"
    And round 1 is marked as the next round
