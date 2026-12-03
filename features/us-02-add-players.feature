@players @us-02
Feature: US-02 Add players to a team
  As a team captain, I want to add players to my team
  so that the organiser knows who is playing.

  Background:
    Given the captain's team "Engineering Eagles" is registered

  Scenario: Add a player with a name and a free shirt number
    When the captain adds player "Test Player A" with shirt number 7
    Then the player is saved
    And the squad of "Engineering Eagles" lists "#7 Test Player A"

  Scenario: A shirt number cannot be used twice in the same team
    Given the squad already has player "Test Player A" with shirt number 7
    When the captain adds player "Test Player B" with shirt number 7
    Then the player is rejected with the message "Shirt number 7 is already used in this team."

  Scenario: A player needs a name
    When the captain adds player "" with shirt number 5
    Then the player is rejected with the message "Player name cannot be empty."
